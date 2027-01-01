export const byId = (id) => document.getElementById(id);

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function cloneTemplate(id) {
  return byId(id).content.firstElementChild.cloneNode(true);
}

export function isNewerVersion(remote, local) {
  const [remoteCore, remotePrerelease] = remote.split(/-(.*)/);
  const [localCore, localPrerelease] = local.split(/-(.*)/);
  const remoteParts = remoteCore.split(".").map(Number);
  const localParts = localCore.split(".").map(Number);

  for (let i = 0; i < Math.max(remoteParts.length, localParts.length); i++) {
    const difference = (remoteParts[i] || 0) - (localParts[i] || 0);
    if (difference !== 0) return difference > 0;
  }
  return Boolean(localPrerelease) && !remotePrerelease;
}
