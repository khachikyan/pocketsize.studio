// The address is put together here, so that bots reading the pages don't find it.
for (const spot of document.querySelectorAll(".mail")) {
  const address = ["hello", ["pocketsize", "studio"].join(".")].join("@");
  const link = document.createElement("a");
  link.href = "mailto:" + address;
  link.textContent = spot.dataset.label || address;
  spot.replaceWith(link);
}
