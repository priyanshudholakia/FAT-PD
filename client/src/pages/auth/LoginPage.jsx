import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import HomePage from "../home/HomePage";

export default function LoginPage() {
  const { openAuthModal } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    openAuthModal("login");
    navigate("/", { replace: true });
  }, [openAuthModal, navigate]);

  return <HomePage />;
}
