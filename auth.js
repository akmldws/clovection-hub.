
/* =========================================
   CLOVECTION HUB — AUTHENTICATION SYSTEM
   ========================================= */

const supabaseClient = window.supabase.createClient(
  window.CLOVECTION_SUPABASE_URL,
  window.CLOVECTION_SUPABASE_ANON_KEY
);

window.clovectionSupabase = supabaseClient;

// REGISTER CUSTOMER / VENDOR
window.registerClovection = async function (formData) {
  const {
    fullName,
    email,
    password,
    role,
    businessName
  } = formData;

  if (!["customer", "vendor"].includes(role)) {
    return { error: { message: "Jenis akun tidak valid." } };
  }

  if (role === "vendor" && !businessName?.trim()) {
    return { error: { message: "Nama usaha wajib diisi." } };
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin + "/",
      data: {
        full_name: fullName.trim(),
        role: role,
        ...(role === "vendor"
          ? { business_name: businessName.trim() }
          : {})
      }
    }
  });

  if (error) return { error };

  return {
    data,
    message: "Pendaftaran berhasil. Silakan periksa email untuk verifikasi akun."
  };
};

// LOGIN
window.loginClovection = async function (email, password) {
  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) return { error };

  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("role, full_name")
      .eq("id", data.user.id)
      .single();

  if (profileError) {
    await supabaseClient.auth.signOut();
    return { error: profileError };
  }

  if (profile.role === "vendor") {
    window.location.href = "/vendor.html";
  } else if (profile.role === "customer") {
    window.location.href = "/buyer.html";
  } else if (profile.role === "admin") {
    window.location.href = "/admin.html";
  } else {
    await supabaseClient.auth.signOut();
    return { error: { message: "Peran akun tidak dikenali." } };
  }

  return { data };
};

// LOGOUT
window.logoutClovection = async function () {
  const { error } = await supabaseClient.auth.signOut();

  if (!error) {
    window.location.href = "/";
  }

  return { error };
};

// CHECK LOGIN SESSION
window.getClovectionSession = async function () {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) return { error };

  return { session: data.session };
};

// GET USER PROFILE
window.getClovectionProfile = async function () {
  const { data: { user } } =
    await supabaseClient.auth.getUser();

  if (!user) return { error: { message: "Belum login." } };

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id, role, full_name, phone")
    .eq("id", user.id)
    .single();

  return { data, error };
};
