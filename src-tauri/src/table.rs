use unicode_width::UnicodeWidthChar;

const MULTI_WORD_HEADERS: [(&str, &str); 2] = [("장치 ID", "장치_ID"), ("사용 가능", "사용_가능")];
const STORE_ID_LENGTH: usize = 12;

pub fn parse(text: &str) -> Vec<Vec<String>> {
    let lines: Vec<&str> = text.lines().map(visible_segment).collect();
    let mut rows = Vec::new();

    for index in 1..lines.len() {
        if is_separator(lines[index]) {
            collect_rows(lines[index - 1], &lines[index + 1..], &mut rows);
        }
    }

    rows
}

fn visible_segment(line: &str) -> &str {
    line.rsplit('\r')
        .find(|segment| !segment.trim().is_empty())
        .unwrap_or_default()
}

fn is_separator(line: &str) -> bool {
    let line = line.trim();
    line.len() >= 3 && line.bytes().all(|byte| byte == b'-')
}

fn collect_rows(header: &str, lines: &[&str], rows: &mut Vec<Vec<String>>) {
    let block_length = lines
        .iter()
        .position(|line| line.trim().is_empty())
        .unwrap_or(lines.len());
    let block = &lines[..block_length];

    let mut starts = header_starts(header);
    starts.retain(|&start| {
        start == 0
            || block
                .iter()
                .any(|line| split_columns(line, &[0, start]).is_some())
    });

    rows.extend(block.iter().map_while(|line| {
        split_columns(line, &starts)
            .filter(|columns| is_package_id(columns.get(1)))
            .or_else(|| split_from_right(line, starts.len()))
    }));
}

fn header_starts(header: &str) -> Vec<usize> {
    let header = MULTI_WORD_HEADERS
        .iter()
        .fold(header.to_owned(), |header, (spaced, joined)| {
            header.replace(spaced, joined)
        });

    let mut starts = Vec::new();
    let mut position = 0;
    let mut after_space = true;

    for character in header.chars() {
        if character != ' ' && after_space {
            starts.push(position);
        }
        after_space = character == ' ';
        position += character.width().unwrap_or(0);
    }

    starts
}

fn split_columns(line: &str, starts: &[usize]) -> Option<Vec<String>> {
    let mut columns = vec![String::new(); starts.len()];
    let mut column = 0;
    let mut position = 0;
    let mut previous = ' ';

    for character in line.chars() {
        while column + 1 < starts.len() && position >= starts[column + 1] {
            if position != starts[column + 1] || previous != ' ' {
                return None;
            }
            column += 1;
        }
        columns.get_mut(column)?.push(character);
        position += character.width().unwrap_or(0);
        previous = character;
    }

    for value in &mut columns {
        value.truncate(value.trim_end().len());
        value.drain(..value.len() - value.trim_start().len());
    }

    Some(columns)
}

fn is_package_id(value: Option<&String>) -> bool {
    value.is_some_and(|id| !id.is_empty() && !id.contains(char::is_whitespace))
}

fn split_from_right(line: &str, column_count: usize) -> Option<Vec<String>> {
    if !(4..=5).contains(&column_count) {
        return None;
    }

    let mut tokens: Vec<&str> = line.split_whitespace().collect();
    let source = if column_count == 5 {
        tokens.pop()
    } else {
        None
    };
    let available = tokens.pop()?;
    let mut installed = tokens.pop()?.to_owned();

    if let Some(qualifier) = tokens
        .last()
        .copied()
        .filter(|token| matches!(*token, "<" | ">"))
    {
        installed = format!("{qualifier} {installed}");
        tokens.pop();
    }

    let id = tokens.pop()?;
    let looks_like_id = id.trim_matches('.').contains('.')
        || (id.len() == STORE_ID_LENGTH && id.bytes().all(|byte| byte.is_ascii_alphanumeric()));

    if tokens.is_empty() || !looks_like_id {
        return None;
    }

    let mut columns = vec![
        tokens.join(" "),
        id.to_owned(),
        installed,
        available.to_owned(),
    ];
    columns.extend(source.map(str::to_owned));
    Some(columns)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn render(header: &[&str], rows: &[&[&str]]) -> String {
        let width = |value: &str| -> usize {
            value
                .chars()
                .map(|character| character.width().unwrap_or(0))
                .sum()
        };
        let widths: Vec<usize> = (0..header.len())
            .map(|column| {
                rows.iter()
                    .map(|row| width(row[column]))
                    .chain([width(header[column])])
                    .max()
                    .unwrap()
            })
            .collect();
        let line = |values: &[&str]| {
            values
                .iter()
                .zip(&widths)
                .map(|(value, column)| format!("{value}{}", " ".repeat(column - width(value))))
                .collect::<Vec<_>>()
                .join(" ")
        };

        let mut output = vec![line(header), "-".repeat(widths.iter().sum::<usize>() + 4)];
        output.extend(rows.iter().map(|row| line(row)));
        output.join("\r\n") + "\r\n"
    }

    const HEADER: [&str; 5] = ["Name", "Id", "Version", "Available", "Source"];

    #[test]
    fn keeps_qualified_versions_in_their_column() {
        let text = render(
            &HEADER,
            &[
                &[
                    "1Password",
                    "AgileBits.1Password",
                    "< 8.12.50.20",
                    "8.12.50.20",
                    "winget",
                ],
                &["Zed", "ZedIndustries.Zed", "1.32.0", "1.33.0", "winget"],
            ],
        );
        let rows = parse(&text);
        assert_eq!(
            rows[0][1..4],
            ["AgileBits.1Password", "< 8.12.50.20", "8.12.50.20"]
        );
        assert_eq!(
            rows[1],
            ["Zed", "ZedIndustries.Zed", "1.32.0", "1.33.0", "winget"]
        );
    }

    #[test]
    fn reads_tables_without_a_source_column() {
        let text = render(
            &HEADER[..4],
            &[&["Zed Editor", "ZedIndustries.Zed", "1.32.0", "1.33.0"]],
        );
        assert_eq!(
            parse(&text),
            [["Zed Editor", "ZedIndustries.Zed", "1.32.0", "1.33.0"]]
        );
    }

    #[test]
    fn stops_at_localized_footers() {
        for footer in [
            "1 upgrades available.",
            "12 mises à niveau disponibles.",
            "Dostępne uaktualnienia: 1.",
            "3 package(s) have version numbers that cannot be determined. Use --include-unknown to see all results.",
        ] {
            let text = render(&HEADER, &[&["Zed", "ZedIndustries.Zed", "1", "2", "winget"]]) + footer;
            assert_eq!(parse(&text).len(), 1, "{footer}");
        }
    }

    #[test]
    fn reads_the_explicit_upgrade_table() {
        let first = render(
            &HEADER,
            &[&["Zed", "ZedIndustries.Zed", "1", "2", "winget"]],
        );
        let second = render(
            &HEADER,
            &[&["Spotify", "Spotify.Spotify", "1", "2", "winget"]],
        );
        let text = format!("{first}1 upgrades available.\r\n\r\nRequire explicit targeting for upgrade:\r\n{second}");
        let ids: Vec<String> = parse(&text).into_iter().map(|row| row[1].clone()).collect();
        assert_eq!(ids, ["ZedIndustries.Zed", "Spotify.Spotify"]);
    }

    #[test]
    fn handles_wide_characters_and_spaced_headers() {
        let text = render(
            &["이름", "장치 ID", "버전", "사용 가능", "원본"],
            &[
                &["카카오톡", "Kakao.KakaoTalk", "4.1", "4.2", "winget"],
                &["微信", "Tencent.WeChat", "3.9", "4.0", "winget"],
            ],
        );
        assert_eq!(
            parse(&text)[1],
            ["微信", "Tencent.WeChat", "3.9", "4.0", "winget"]
        );
    }

    #[test]
    fn skips_spinner_output_before_the_header() {
        let text = format!(
            "\r   - \r   \\ \r          \r{}",
            render(
                &HEADER,
                &[&["Zed", "ZedIndustries.Zed", "1", "2", "winget"]]
            )
        );
        assert_eq!(parse(&text).len(), 1);
    }

    #[test]
    fn falls_back_when_display_width_is_ambiguous() {
        let text = "Name    Id              Version Available Source\n\
                    -------------------------------------------------\n\
                    Abc     Vendor.Abc      1.0     2.0       winget\n\
                    Wide App Vendor.WideApp  < 1.0   2.0       winget\n";
        assert_eq!(
            parse(text)[1],
            ["Wide App", "Vendor.WideApp", "< 1.0", "2.0", "winget"]
        );
    }

    #[test]
    fn reads_pin_tables_with_spaced_headers() {
        let text = render(
            &["Name", "Id", "Version", "Source", "Pin type"],
            &[&["Zed", "ZedIndustries.Zed", "1.32.0", "winget", "Pinning"]],
        );
        assert_eq!(parse(&text)[0][..2], ["Zed", "ZedIndustries.Zed"]);
    }
}
