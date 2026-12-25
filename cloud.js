import { firebaseConfig } from './firebase-config.js';

export async function connectCloud() {
  if (!['apiKey', 'authDomain', 'projectId', 'appId'].every(key => firebaseConfig[key]?.trim())) {
    throw new Error('請先填好 firebase-config.js，再用 GitHub Pages 的 HTTPS 網址開啟。');
  }
  const base = 'https://www.gstatic.com/firebasejs/11.10.0/';
  const [app, auth, db] = await Promise.all([
    import(base + 'firebase-app.js'),
    import(base + 'firebase-auth.js'),
    import(base + 'firebase-firestore.js'),
  ]);
  const firebase = app.initializeApp(firebaseConfig);
  const login = auth.getAuth(firebase);
  const store = db.getFirestore(firebase);
  const ref = uid => db.doc(store, 'stockJournalUsers', uid);
  return {
    currentUser: () => login.currentUser,
    observe: callback => auth.onAuthStateChanged(login, callback),
    login: () => auth.signInWithPopup(login, new auth.GoogleAuthProvider()),
    logout: () => auth.signOut(login),
    async reauthenticate(uid) { if(login.currentUser?.uid!==uid) throw Error("帳號不符"); await auth.reauthenticateWithPopup(login.currentUser,new auth.GoogleAuthProvider()); },
    watch(uid, onRecord, onError) {
      return db.onSnapshot(ref(uid), {includeMetadataChanges:true}, snapshot => {
        if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
          onRecord(snapshot.data() ?? {revision:0, data:{}});
        }
      }, onError);
    },
    async write(uid, expected, data) {
      const size = new TextEncoder().encode(JSON.stringify(data)).length;
      if (size > 850000) throw new Error('資料已接近此版本的雲端容量上限，請先匯出備份。');
      return db.runTransaction(store, async transaction => {
        const document = ref(uid);
        const snapshot = await transaction.get(document);
        const revision = snapshot.data()?.revision ?? 0;
        if (revision !== expected) throw new Error('另一個視窗已更新資料，請關閉表單重新開啟後再試。');
        const record = {revision:revision + 1, data};
        transaction.set(document, record);
        return record;
      });
    },
  };
}
