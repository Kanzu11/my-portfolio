import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ResumeModalProvider } from "./context/ResumeModalContext";
import { ProjectModalProvider } from "./context/ProjectModalContext";
import InteractiveBackground from "./components/InteractiveBackground";

export default function App() {
  return (
    <ResumeModalProvider>
      <ProjectModalProvider>
        <InteractiveBackground />
        <RouterProvider router={router} />
      </ProjectModalProvider>
    </ResumeModalProvider>
  );
}
