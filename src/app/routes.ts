import { createBrowserRouter } from "react-router";
import RootLayout from "./components/RootLayout";
import HomePage from "./pages/HomePage";
import ProjectsPage from "./pages/ProjectsPage";
import AboutPage from "./pages/AboutPage";
import ContactsPage from "./pages/ContactsPage";
import NotFoundPage from "./pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: HomePage,
      },
      {
        path: "projects",
        Component: ProjectsPage,
      },
      {
        path: "about",
        Component: AboutPage,
      },
      {
        path: "contacts",
        Component: ContactsPage,
      },
      {
        path: "*",
        Component: NotFoundPage,
      },
    ],
  },
]);
