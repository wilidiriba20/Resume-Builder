import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import Prieview from "./pages/Prieview";
import Login from "./pages/Login";
import { useDispatch } from "react-redux";
import api from "./configs/api";
import { setLoading, login, logout } from "./app/features/authSlice";
import { Toaster } from "react-hot-toast";

function App() {
    const dispatch = useDispatch();

    const getUserData = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            dispatch(setLoading(false));
            return;
        }

        try {
            const { data } = await api.get("/api/users/data", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (data.user) {
                dispatch(
                    login({
                        token,
                        user: data.user,
                    })
                );
            }
        } catch (error) {
            console.log("Authentication failed:", error);

            localStorage.removeItem("token");
            dispatch(logout());
        } finally {
            dispatch(setLoading(false));
        }
    };

    useEffect(() => {
        getUserData();
    }, []);

    return (
        <>
            <Toaster />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route path="/app" element={<Layout />}>
                    <Route index element={<Dashboard />} />

                    <Route
                        path="builder/:resumeId"
                        element={<ResumeBuilder />}
                    />
                </Route>

                <Route
                    path="/view/:resumeId"
                    element={<Prieview />}
                />
            </Routes>
        </>
    );
}

export default App;