"use client";

import { Lock } from "lucide-react";
import { useActionState } from "react";

import { adminLogin } from "@/app/actions";

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(adminLogin, null);

  return (
    <form action={formAction} className="login-panel">
      <Lock size={22} />
      <h1>管理员登录</h1>
      <input name="password" type="password" placeholder="输入后台密码" />
      <button type="submit" disabled={pending}>
        {pending ? "进入中..." : "进入后台"}
      </button>
      {process.env.NODE_ENV !== "production" ? <small>本地默认密码：driftfish</small> : null}
      {state?.message ? <p>{state.message}</p> : null}
    </form>
  );
}
