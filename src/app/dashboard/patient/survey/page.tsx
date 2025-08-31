"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase/client";
import { doc, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";

const questions = [
  "How often do you feel anxious?",
  "How often do you feel sad or depressed?",
  "How well do you sleep at night?",
  "Do you feel motivated to do daily tasks?",
  "Do you have trouble concentrating?",
  "How often do you feel socially withdrawn?",
  "Do you experience mood swings?",
  "How would you rate your overall mental health?",
];

const options = ["Never", "Sometimes", "Often", "Always"];

export default function SurveyPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [answers, setAnswers] = useState<string[]>(Array(questions.length).fill(""));

  const handleChange = (qIndex: number, value: string) => {
    const copy = [...answers];
    copy[qIndex] = value;
    setAnswers(copy);
  };

  const handleSubmit = async () => {
    if (!user) return;
    await setDoc(doc(db, "patients", user.uid, "survey", "initial"), {
      answers,
      createdAt: Date.now(),
    });
    router.push("/dashboard/patient/chatbot");
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Mental Wellbeing Survey</h1>
      {questions.map((q, idx) => (
        <div key={idx} className="mb-4">
          <p className="font-medium">{q}</p>
          <div className="flex gap-3 mt-2">
            {options.map((opt) => (
              <label key={opt} className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={answers[idx] === opt}
                  onChange={() => handleChange(idx, opt)}
                />
                {opt}
              </label>
            ))}
          </div>
        </div>
      ))}
      <Button onClick={handleSubmit} disabled={answers.includes("")}>
        Submit Survey
      </Button>
    </div>
  );
}
