import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ResumeModalProvider } from "./context/ResumeModalContext";
import { ProjectModalProvider } from "./context/ProjectModalContext";
import { RagModalProvider } from "./context/RagModalContext";
import InteractiveBackground from "./components/InteractiveBackground";

export default function App() {
  return (
    <ResumeModalProvider>
      <ProjectModalProvider>
        <RagModalProvider>
          <InteractiveBackground />
          <RouterProvider router={router} />
        </RagModalProvider>
      </ProjectModalProvider>
    </ResumeModalProvider>
  );
}
