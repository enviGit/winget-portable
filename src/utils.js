export const byId = (id) => document.getElementById(id);

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function cloneTemplate(id) {
  return byId(id).content.firstElementChild.cloneNode(true);
}
