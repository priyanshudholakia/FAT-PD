import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import HomePage from "../home/HomePage";

export default function SignupPage() {
  const { openAuthModal } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    openAuthModal("signup");
    navigate("/", { replace: true });
  }, [openAuthModal, navigate]);

  return <HomePage />;
}
