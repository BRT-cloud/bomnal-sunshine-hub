import { Toaster } from "sonner";
import Home from "./pages/Home";

/*
 * 봄날의 햇살 — 교사용 교육 도구 허브
 * Theme: Radiant 4-Season Spring Sunlight & Orbital Tool Stage
 */

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "var(--font-body)",
            fontSize: "0.9375rem",
            borderRadius: "1rem",
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--foreground)",
            boxShadow: "0 12px 32px -10px rgba(90, 58, 16, 0.14)",
          },
        }}
      />
      <Home />
    </>
  );
}

export default App;
