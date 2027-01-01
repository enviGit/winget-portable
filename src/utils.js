export const byId = (id) => document.getElementById(id);

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function cloneTemplate(id) {
  return byId(id).content.firstElementChild.cloneNode(true);
}

export function isNewerVersion(remote, local) {
  const remoteParts = remote.split(".").map(Number);
  const localParts = local.split(".").map(Number);

  for (let i = 0; i < Math.max(remoteParts.length, localParts.length); i++) {
    const difference = (remoteParts[i] || 0) - (localParts[i] || 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}
