import { Toaster } from "sonner";
import Home from "./pages/Home";

/*
 * 봄날의 햇살 — 교사용 교육 도구 허브
 * Theme: Atelier Sunlight (모던 에디토리얼 햇살 아틀리에)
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
            borderRadius: "0.875rem",
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--foreground)",
            boxShadow: "0 10px 30px -8px rgba(15, 23, 42, 0.12)",
          },
        }}
      />
      <Home />
    </>
  );
}

export default App;
