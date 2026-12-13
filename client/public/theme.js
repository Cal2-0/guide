try {
  if (localStorage.getItem("theme") === "light" || (localStorage.getItem("theme") === "system" && matchMedia("(prefers-color-scheme: light)").matches)) {
    document.documentElement.classList.replace("dark", "light");
  }
} catch { /* Use the default theme when storage is blocked. */ }
