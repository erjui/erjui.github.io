const portrait = document.querySelector(".profile-portrait");
const crop = portrait.querySelector(".profile-photo-crop");
const alternates = ["01-valley", "02-lion", "03-gorge-bridge", "04-city-waterfront"]
  .map((name) => {
    const image = new Image();
    image.alt = "";
    image.className = `profile-alternate ${name.slice(3)}`;
    return { image, source: `assets/profile-hover/${name}.jpg` };
  });

let selection;
let visibleImage;
let previousAlternate;
let pressedPointerType;

function loadAlternate(alternate) {
  if (!alternate.ready) {
    alternate.image.src = alternate.source;
    alternate.ready = alternate.image.decode().then(() => alternate.image, () => null);
  }
  return alternate.ready;
}

if (matchMedia("(any-hover: hover) and (any-pointer: fine)").matches) {
  window.addEventListener("load", () => alternates.forEach(loadAlternate), { once: true });
}

async function showAlternate(source, inOrder = false) {
  let alternate;
  if (inOrder) {
    const currentIndex = alternates.indexOf(selection?.alternate ?? previousAlternate);
    alternate = alternates[(currentIndex + 1) % alternates.length];
  } else {
    const choices = alternates.filter((photo) => photo !== previousAlternate && photo !== selection?.alternate);
    alternate = choices[Math.floor(Math.random() * choices.length)];
  }
  const request = { alternate, source };
  selection = request;
  const image = await loadAlternate(alternate);

  if (!image || selection !== request) return;
  visibleImage?.remove();
  crop.append(image);
  visibleImage = image;
  previousAlternate = alternate;
}

function restorePortrait() {
  selection = undefined;
  visibleImage?.remove();
  visibleImage = undefined;
}

portrait.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") showAlternate("mouse");
});

portrait.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse" && selection?.source === "mouse") restorePortrait();
});

portrait.addEventListener("pointerdown", (event) => {
  pressedPointerType = event.pointerType;
});

portrait.addEventListener("click", (event) => {
  const pointerType = event.pointerType || pressedPointerType;
  pressedPointerType = undefined;
  const source = event.detail > 0 && pointerType === "mouse" ? "mouse" : "activation";
  showAlternate(source, true);
});

document.addEventListener("pointerdown", (event) => {
  if (!portrait.contains(event.target)) restorePortrait();
});

portrait.addEventListener("keydown", (event) => {
  if (event.key === "Escape") restorePortrait();
});
