import { Toaster } from "sonner";
import Home from "./pages/Home";

/*
 * 봄날의 햇살 — 교사용 교육 도구 허브
 * Theme: 4-Season Editorial Paper, Ink & Sunbeam Thread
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
            borderRadius: "2px",
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--foreground)",
            boxShadow: "none",
          },
        }}
      />
      <Home />
    </>
  );
}

export default App;
