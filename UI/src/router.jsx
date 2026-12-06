import { createBrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import AdminShell from "./admin/AdminShell.jsx";
import RequireAdmin from "./auth/RequireAdmin.jsx";
import Bus from "./pages/Schedule/Bus.jsx";
import Contact from "./pages/Contact/Contact.jsx";
import Course from "./pages/Course/Courses.jsx";
import Academic from "./pages/Edu/Academic.jsx";
import Syllabus from "./pages/Edu/Syllabus.jsx";
import GPACalculator from "./pages/GPA/GPACalculator.jsx";
import Home from "./pages/Home/Home.jsx";
import Fee from "./pages/Others/Fee.jsx";
import Photo from "./pages/Others/Photo.jsx";
import Member from "./pages/People/Member.jsx";
import Teacher from "./pages/People/Teacher.jsx";
import Class from "./pages/Schedule/Class.jsx";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <App />,
      children: [
        { index: true, element: <Home /> },
        { path: "courses", element: <Course /> },
        { path: "class", element: <Class /> },
        { path: "teacher", element: <Teacher /> },
        { path: "member", element: <Member /> },
        { path: "ac", element: <Academic /> },
        { path: "syllabus", element: <Syllabus /> },
        { path: "bus", element: <Bus /> },
        { path: "photo", element: <Photo /> },
        { path: "cgpa", element: <GPACalculator /> },
        { path: "fee", element: <Fee /> },
        { path: "contact", element: <Contact /> },
        {
          // Loaded on demand, so the admin CSS is not part of the public bundle.
          path: "admin",
          lazy: async () => {
            const { default: AdminLayout } = await import("./admin/AdminLayout.jsx");
            return { Component: AdminLayout };
          },
          children: [
            {
              path: "login",
              lazy: async () => {
                const { default: Login } = await import("./auth/Login.jsx");
                return { Component: Login };
              },
            },
            {
              // Every admin page goes inside this guard.
              element: <RequireAdmin />,
              children: [
                {
                  element: <AdminShell />,
                  children: [
                    {
                      index: true,
                      lazy: async () => {
                        const { default: Dashboard } = await import("./admin/Dashboard.jsx");
                        return { Component: Dashboard };
                      },
                    },
                    {
                      path: ":entity",
                      lazy: async () => {
                        const { default: EntityList } = await import("./admin/entities/EntityList.jsx");
                        return { Component: EntityList };
                      },
                    },
                    {
                      path: ":entity/new",
                      lazy: async () => {
                        const { default: EntityForm } = await import("./admin/entities/EntityForm.jsx");
                        return { Component: EntityForm };
                      },
                    },
                    {
                      path: ":entity/:id/edit",
                      lazy: async () => {
                        const { default: EntityForm } = await import("./admin/entities/EntityForm.jsx");
                        return { Component: EntityForm };
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  { future: { v7_relativeSplatPath: true } }
);
