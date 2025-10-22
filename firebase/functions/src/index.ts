/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
const { Firestore } = require("firebase-admin/firestore");

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

// import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import * as dotenv from 'dotenv';
dotenv.config({ path: '../dotenv.env' });

// Initialize Firebase Admin
const adminConfig = process.env.FUNCTIONS_EMULATOR ? {
  projectId: process.env.GCLOUD_PROJECT || 'to-do-list-382ed',
} : {
  projectId: process.env.FIREBASE_PROJECT_ID || 'to-do-list-382ed',
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  }),
};
if (!admin.apps.length) {
  admin.initializeApp(adminConfig);
}

// Get Firestore instance
const db = admin.firestore();

// Configure Firestore for local emulator in development
if (process.env.FUNCTIONS_EMULATOR) {
  db.settings({
    host: 'localhost:8080',
    ssl: false
  });
}

export const helloWorld = onRequest((req: Request, res: Response) => {
  res.send("Hello from Firebase!");
});

export const base1 = onRequest(async (req: Request, res: Response) => {
  try {
    // Test write
    const testDocRef = db.collection('test').doc('connection-test');
    /*await testDocRef.set({
      message: 'Testing Firestore connection',
      timestamp: Firestore.FieldValue.serverTimestamp()
    });*/
    
    // Test read
    const doc = await testDocRef.get();
    
    if (!doc.exists) {
      throw new Error('Failed to read test document');
    }
    
    console.log('Firestore test document:', doc.data());
    
    res.status(200).json({
      status: 'success',
      message: `Successfully connected to Firestore ${doc.data()?.message}`,
      testData: doc.data()
    });
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Firestore connection error:", error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to connect to Firestore',
      error: errorMessage
    });
  }
});