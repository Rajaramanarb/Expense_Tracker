"use client";
import AuthForm from "@/components/forms/AuthForm";
import { signUpWithCredentials } from "@/lib/actions/auth.action";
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
      onSubmit={signUpWithCredentials}
    />
  );
};

export default SignUp;
