"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export default function SetupAdminPage() {
  const [status, setStatus] = useState("checking")
  const [message, setMessage] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function setupUser() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          setStatus("error")
          setMessage("Not authenticated. Please login first.")
          return
        }

        setMessage(`Found auth user: ${user.email} (${user.id})`)

        // Check if user exists in public.users
        const { data: userData } = await supabase
          .from("users")
          .select("*")
          .eq("id", user.id)
          .single()

        if (userData) {
          setStatus("exists")
          setMessage(`User profile already exists! Role: ${userData.role}`)
          setTimeout(() => router.push("/dashboard"), 2000)
          return
        }

        // User doesn't exist, create them
        setMessage("Creating user profile...")
        const { error: insertError } = await supabase.from("users").insert({
          id: user.id,
          email: user.email!,
          role: user.email === "admin@glowline.com" ? "admin" : "distributor",
          full_name: user.email === "admin@glowline.com" ? "System Administrator" : null,
        })

        if (insertError) {
          setStatus("error")
          setMessage(`Error: ${insertError.message}`)
          return
        }

        setStatus("success")
        setMessage("User profile created successfully! Redirecting...")
        setTimeout(() => router.push("/dashboard"), 2000)
      } catch (err: any) {
        setStatus("error")
        setMessage(`Error: ${err.message}`)
      }
    }

    setupUser()
  }, [router, supabase])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold mb-4 text-center">Setup Admin Profile</h1>
        
        <div className="mb-4">
          <div className={`p-4 rounded ${
            status === "checking" ? "bg-blue-50 text-blue-800" :
            status === "success" ? "bg-green-50 text-green-800" :
            status === "exists" ? "bg-yellow-50 text-yellow-800" :
            "bg-red-50 text-red-800"
          }`}>
            <p className="font-medium">
              {status === "checking" && "⏳ Checking..."}
              {status === "success" && "✅ Success!"}
              {status === "exists" && "ℹ️ Already Setup"}
              {status === "error" && "❌ Error"}
            </p>
            <p className="text-sm mt-2">{message}</p>
          </div>
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>If this doesn't work, run the SQL script:</p>
          <code className="block mt-2 p-2 bg-gray-100 rounded text-xs">
            scripts/fix_admin_now.sql
          </code>
        </div>
      </div>
    </div>
  )
}
