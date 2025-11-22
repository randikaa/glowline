"use server"

import { createClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

export async function createDistributor(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const fullName = formData.get("fullName") as string

  if (!email || !password || !fullName) {
    return { error: "All fields are required" }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  if (!supabaseServiceKey) {
    return { error: "Service role key not configured. Add SUPABASE_SERVICE_ROLE_KEY to .env.local" }
  }

  // Create admin client with service role
  const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  try {
    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        role: "distributor",
      },
    })

    if (authError) throw authError

    // Create user profile (trigger should handle this, but let's be explicit)
    const { error: profileError } = await supabaseAdmin.from("users").insert({
      id: authData.user.id,
      email,
      role: "distributor",
      full_name: fullName,
    })

    // Ignore conflict errors (trigger might have already created it)
    if (profileError && !profileError.message.includes("duplicate")) {
      throw profileError
    }

    revalidatePath("/dashboard/admin/distributors")
    return { success: true }
  } catch (error: any) {
    console.error("Error creating distributor:", error)
    return { error: error.message || "Failed to create distributor" }
  }
}
