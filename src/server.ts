import app from "./app";

// fallback port configuration
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[BOOT] Server successfully started listening on port ${PORT}`);
});
