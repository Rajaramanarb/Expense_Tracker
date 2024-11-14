"use client";
import AuthForm from "@/components/forms/AuthForm";
import { SignInSchema, SignUpSchema } from "@/lib/validations";
import React from "react";

const SignUp = () => {
  const defaultData = {
    email: "",
    password: "",
    name: "",
    username: "",
  };
  return (
    <AuthForm
      formType="SIGN_UP"
      schema={SignUpSchema}
      defaultValues={defaultData}
      onSubmit={(data) => Promise.resolve({ success: true, data })}
    />
  );
};

export default SignUp;
