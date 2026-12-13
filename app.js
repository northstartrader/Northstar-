  function creditAccount(email, amount, note = "Customer Service Deposit") {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const val = Math.round(Number(amount) * 100) / 100;
    if (!cleanEmail || !Number.isFinite(val) || val <= 0) {
      return { ok: false, msg: "Provide a valid email and positive amount." };
    }

    const db = loadDB();
    const user = db[cleanEmail];
    if (!user) {
      return { ok: false, msg: "No account found for that email in this browser." };
    }

    user.balance = Math.round(((Number(user.balance) || 0) + val) * 100) / 100;
    user.transactions = Array.isArray(user.transactions) ? user.transactions : [];
    user.transactions.unshift({
      type: "deposit",
      method: note,
      reference: `CS-${Date.now().toString().slice(-8)}`,
      amount: val,
      status: "completed",
      created_at: new Date().toISOString()
    });

    saveDB(db);
    if (state.email === cleanEmail) {
      state.account = user;
      notify();
    }
    return { ok: true, msg: `Credited ${money(val)} to ${cleanEmail}.`, balance: user.balance };
  }
