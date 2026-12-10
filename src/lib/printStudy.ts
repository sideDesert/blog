const query = new URLSearchParams(location.search);
if (query.get("look") === "print") {
  document.documentElement.dataset.look = "print";
}

export {};
