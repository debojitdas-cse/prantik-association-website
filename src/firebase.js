
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import { getAuth } from 'firebase/auth'

import {
  initializeAppCheck,
  ReCaptchaV3Provider
} from 'firebase/app-check'

const firebaseConfig = {
  apiKey: "AIzaSyD5VJkbxOBJ0d0DDMHHHyCENnzTFFCMUW0",
  authDomain: "prantik-association.firebaseapp.com",
  projectId: "prantik-association",
  storageBucket: "prantik-association.firebasestorage.app",
  messagingSenderId: "819967643359",
  appId: "1:819967643359:web:9016ba244016cb877e236a"
}

const app = initializeApp(firebaseConfig)

// Firebase App Check
initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider(
    '6LcUkC0uAAAAAGe2BlZYce6x_Wjh7GN1NgDMwmFi'
  ),
  isTokenAutoRefreshEnabled: true
})

// Firestore
export const db = getFirestore(app, 'default')

// Authentication
export const auth = getAuth(app)

// Storage
export const storage = getStorage(app)

export default app
