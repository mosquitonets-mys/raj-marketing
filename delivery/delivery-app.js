document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector("#deliveryLogin");
  const panel = document.querySelector("#deliveryPanel");
  const message = document.querySelector("#deliveryMessage");
  const list = document.querySelector("#deliveryList");
  const logout = document.querySelector("#deliveryLogout");
  if (!loginForm || !panel || !list) return;

  const show = (text) => {
    if (message) message.textContent = text;
  };
  const sdkReady = () =>
    window.RM_FIREBASE_READY && window.RM_AUTH && window.RM_DB;

  async function loadAssignments() {
    if (!sdkReady()) {
      show(
        "Firebase is not configured. Add firebase-config.js and enable Firebase Authentication."
      );
      return;
    }
    const user = window.RM_AUTH.currentUser;
    if (!user) return;
    show("Loading assigned deliveries…");
    try {
      const {
        collection,
        query,
        where,
        getDocs,
        updateDoc,
        doc,
        serverTimestamp,
      } = window.RM_FIREBASE_SDK;
      const q = query(
        collection(window.RM_DB, "deliveryAssignments"),
        where("deliveryUid", "==", user.uid)
      );
      const snapshot = await getDocs(q);
      list.replaceChildren();
      if (snapshot.empty) {
        show("No delivery assignments found.");
        return;
      }
      snapshot.forEach((item) => {
        const data = item.data();
        const card = document.createElement("article");
        card.className = "form-card";
        const title = document.createElement("h3");
        title.textContent = `Order ${data.orderId || item.id}`;
        const address = document.createElement("p");
        address.textContent = data.deliveryAddress || "Address not provided";
        const status = document.createElement("p");
        status.textContent = `Status: ${data.deliveryStatus || "Assigned"}`;
        const select = document.createElement("select");
        [
          "Assigned",
          "Picked Up",
          "Out for Delivery",
          "Delivered",
          "Delivery Attempted",
        ].forEach((value) => {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = value;
          if ((data.deliveryStatus || "Assigned") === value)
            option.selected = true;
          select.append(option);
        });
        const note = document.createElement("input");
        note.placeholder = "Delivery note (optional)";
        const button = document.createElement("button");
        button.className = "button button--primary";
        button.type = "button";
        button.textContent = "Update delivery";
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            await updateDoc(doc(window.RM_DB, "deliveryAssignments", item.id), {
              deliveryStatus: select.value,
              deliveryNote: note.value.slice(0, 300),
              updatedAt: serverTimestamp(),
            });
            status.textContent = `Status: ${select.value}`;
            show("Delivery update saved.");
          } catch (error) {
            console.error(error);
            show("Update failed. Check delivery-role permissions.");
          } finally {
            button.disabled = false;
          }
        });
        card.append(title, address, status, select, note, button);
        list.append(card);
      });
      show("");
    } catch (error) {
      console.error(error);
      show(
        "Could not load assignments. Check Firebase configuration and Firestore rules."
      );
    }
  }

  if (!sdkReady()) {
    document.addEventListener("rm:firebase-ready", () => {
      window.RM_FIREBASE_SDK.onAuthStateChanged(window.RM_AUTH, (user) => {
        loginForm.hidden = !!user;
        panel.hidden = !user;
        if (user) loadAssignments();
      });
    });
  } else {
    window.RM_FIREBASE_SDK.onAuthStateChanged(window.RM_AUTH, (user) => {
      loginForm.hidden = !!user;
      panel.hidden = !user;
      if (user) loadAssignments();
    });
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!sdkReady()) {
      show("Firebase is not configured.");
      return;
    }
    const data = new FormData(loginForm);
    try {
      await window.RM_FIREBASE_SDK.signInWithEmailAndPassword(
        window.RM_AUTH,
        data.get("email"),
        data.get("password")
      );
      show("Signed in.");
    } catch (error) {
      console.error(error);
      show("Sign-in failed. Check the delivery staff account.");
    }
  });
  logout?.addEventListener("click", async () => {
    if (sdkReady()) await window.RM_FIREBASE_SDK.signOut(window.RM_AUTH);
  });
});
