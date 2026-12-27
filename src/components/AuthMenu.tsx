import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { db } from "../lib/supabase";

type AuthForm = {
  email: string;
  password: string;
  username: string;
};

type Feedback = {
  type: "error" | "ok";
  text: string;
};

export default function AuthMenu() {
  const [session, setSession] = useState<Session | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<AuthForm>({
    email: "",
    password: "",
    username: "",
  });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleAuth = async (isSignUp: boolean) => {
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const result = isSignUp
        ? await db.auth.signUp({
            email: form.email,
            password: form.password,
            options: { data: { username: form.username } },
          })
        : await db.auth.signInWithPassword({
            email: form.email,
            password: form.password,
          });

      if (result.error) {
        setFeedback({ type: "error", text: result.error.message });
        return;
      }

      if (isSignUp) {
        setFeedback({ type: "ok", text: "Potvrdi nalog preko emaila." });
      } else {
        setIsOpen(false);
        setForm({ email: "", password: "", username: "" });
      }
    } catch {
      setFeedback({ type: "error", text: "Došlo je do greške. Pokušaj ponovo." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarUpload = async (file?: File) => {
    if (!file || !session) return;
    setFeedback(null);

    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: "error", text: "Slika može imati najviše 2 MB." });
      return;
    }

    const upload = await db.storage
      .from("avatars")
      .upload(session.user.id, file, {
        upsert: true,
        contentType: file.type,
      });

    if (upload.error) {
      setFeedback({ type: "error", text: upload.error.message });
      return;
    }

    const { data } = db.storage.from("avatars").getPublicUrl(session.user.id);
    const avatarUrl = `${data.publicUrl}?v=${Date.now()}`;
    const { error } = await db
      .from("profiles")
      .update({ avatar_url: avatarUrl })
      .eq("id", session.user.id);

    setFeedback(
      error
        ? { type: "error", text: error.message }
        : { type: "ok", text: "Slika je sačuvana." },
    );
  };

  return (
    <>
      <button
        type="button"
        className="chip"
        onClick={() => {
          setFeedback(null);
          setIsOpen((previous) => !previous);
        }}
        aria-expanded={isOpen}
      >
        {session ? "Moj nalog" : "Prijava / Registracija"}
      </button>

      {isOpen && (
        <div className="authPop" role="dialog" aria-label="Korisnički nalog">
          {feedback && (
            <p
              role="status"
              className={feedback.type === "error" ? "form-error" : "form-ok"}
            >
              {feedback.text}
            </p>
          )}

          {session ? (
            <>
              <strong>{session.user.email}</strong>
              <label>
                Slika profila (PNG/JPG, do 2 MB)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) =>
                    handleAvatarUpload(event.target.files?.[0])
                  }
                />
              </label>
              <button
                type="button"
                className="btn compact"
                onClick={async () => {
                  const { error } = await db.auth.signOut();
                  if (error) {
                    setFeedback({ type: "error", text: error.message });
                  } else {
                    setIsOpen(false);
                  }
                }}
              >
                Odjava
              </button>
            </>
          ) : (
            <>
              <input
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={form.email}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    email: event.target.value,
                  }))
                }
              />
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Lozinka"
                value={form.password}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    password: event.target.value,
                  }))
                }
              />
              <input
                type="text"
                autoComplete="username"
                placeholder="Korisničko ime (registracija)"
                value={form.username}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    username: event.target.value,
                  }))
                }
              />
              <button
                type="button"
                className="btn compact"
                disabled={isSubmitting}
                onClick={() => handleAuth(false)}
              >
                Prijava
              </button>
              <button
                type="button"
                className="btn compact ghost"
                disabled={isSubmitting}
                onClick={() => handleAuth(true)}
              >
                Registracija
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
