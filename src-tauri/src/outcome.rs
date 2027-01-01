use serde::Serialize;

pub const INTERNAL_ERROR: u32 = 0x8A15_0001;
pub const NO_PACKAGE_FOUND: u32 = 0x8A15_0014;
pub const UPDATE_NOT_APPLICABLE: u32 = 0x8A15_002B;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Reason {
    StandardUserRequired,
    AdminRequired,
    IncompatibleInstaller,
    NotApplicable,
    HashMismatch,
    DownloadFailed,
    InUse,
    InstallerBusy,
    RebootRequired,
    DiskFull,
    AgreementsRequired,
    Pinned,
    BlockedByPolicy,
    Cancelled,
    NotFound,
    SourceUnavailable,
    InstallerFailed,
    WingetMissing,
    WingetCrashed,
    Unknown,
}

impl Reason {
    pub fn from_code(code: u32) -> Self {
        match code {
            INTERNAL_ERROR => Self::WingetCrashed,
            0x8A15_0056 | 0x8A15_007D => Self::StandardUserRequired,
            0x8A15_0019 => Self::AdminRequired,
            0x8A15_008E | 0x8A15_0114 => Self::IncompatibleInstaller,
            0x8A15_0010 | UPDATE_NOT_APPLICABLE | 0x8A15_004F | 0x8A15_0113 => Self::NotApplicable,
            0x8A15_0011 | 0x8A15_002E => Self::HashMismatch,
            0x8A15_0008 | 0x8A15_0086 | 0x8A15_0107 => Self::DownloadFailed,
            0x8A15_0101 | 0x8A15_0103 | 0x8A15_0111 => Self::InUse,
            0x8A15_0102 | 0x8A15_006D => Self::InstallerBusy,
            0x8A15_010A | 0x8A15_010B => Self::RebootRequired,
            0x8A15_0105 => Self::DiskFull,
            0x8A15_0041 | 0x8A15_0042 | 0x8A15_0046 => Self::AgreementsRequired,
            0x8A15_0068 => Self::Pinned,
            0x8A15_001B | 0x8A15_001C | 0x8A15_003A | 0x8A15_010F => Self::BlockedByPolicy,
            0x8A15_0005 | 0x8A15_010C | 0x8000_4004 | 0x8007_04C7 => Self::Cancelled,
            NO_PACKAGE_FOUND | 0x8A15_0017 => Self::NotFound,
            0x8A15_000B | 0x8A15_000F | 0x8A15_0015 | 0x8A15_003F | 0x8A15_0045 | 0x8A15_004B => {
                Self::SourceUnavailable
            }
            0x8A15_0006 | 0x8A15_001E | 0x8A15_0030 | 0x8A15_0049 | 0x8A15_0108 | 0x8A15_0115 => {
                Self::InstallerFailed
            }
            _ => Self::Unknown,
        }
    }

    pub fn is_fixed_by_source_refresh(self) -> bool {
        matches!(
            self,
            Self::HashMismatch | Self::DownloadFailed | Self::SourceUnavailable
        )
    }

    fn is_fixed_by_reinstall(self) -> bool {
        matches!(self, Self::IncompatibleInstaller | Self::NotApplicable)
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Failure {
    pub reason: Reason,
    pub code: Option<String>,
    pub can_reinstall: bool,
}

impl Failure {
    pub fn from_code(code: u32) -> Self {
        let reason = Reason::from_code(code);
        Self {
            reason,
            code: Some(format!("0x{code:08X}")),
            can_reinstall: reason.is_fixed_by_reinstall(),
        }
    }

    pub fn allowing_reinstall(mut self) -> Self {
        self.can_reinstall = true;
        self
    }
}

impl From<std::io::Error> for Failure {
    fn from(error: std::io::Error) -> Self {
        Self {
            reason: if error.kind() == std::io::ErrorKind::NotFound {
                Reason::WingetMissing
            } else {
                Reason::Unknown
            },
            code: None,
            can_reinstall: false,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn explains_elevation_conflicts() {
        assert_eq!(Reason::from_code(0x8A150056), Reason::StandardUserRequired);
        assert_eq!(Reason::from_code(0x8A15007D), Reason::StandardUserRequired);
    }

    #[test]
    fn offers_reinstall_only_when_it_helps() {
        assert!(Failure::from_code(0x8A15008E).can_reinstall);
        assert!(Failure::from_code(UPDATE_NOT_APPLICABLE).can_reinstall);
        assert!(!Failure::from_code(0x8A150101).can_reinstall);
    }

    #[test]
    fn formats_codes_like_winget_documentation() {
        let failure = Failure::from_code(-1978335189_i32 as u32);
        assert_eq!(failure.code.as_deref(), Some("0x8A15002B"));
    }
}
