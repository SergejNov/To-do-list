/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
//const { Firestore } = require("firebase-admin/firestore");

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
import { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } from './config';

// Initialize Firebase Admin
const adminConfig = {
  projectId: FIREBASE_PROJECT_ID,
  credential: admin.credential.cert({
    projectId: FIREBASE_PROJECT_ID,
    clientEmail: FIREBASE_CLIENT_EMAIL,
    privateKey: FIREBASE_PRIVATE_KEY,
  }),
};
if (!admin.apps.length) {
  admin.initializeApp(adminConfig);
}
const db = admin.firestore();

// Configure Firestore for local emulator in development
/*
if (process.env.FUNCTIONS_EMULATOR) {
  db.settings({
    host: 'localhost:8080',
    ssl: false
  });
}
*/
export const helloWorld = onRequest((req: Request, res: Response) => {
  res.send("Hello from Firebase!");
});

export const printConn = onRequest((req: Request, res: Response) => {
  try {
    const connectionInfo = {
      isEmulator: !!process.env.FIRESTORE_EMULATOR_HOST,
      emulatorHost: process.env.FIRESTORE_EMULATOR_HOST || 'Not using emulator',
      settings: {
        host: db.settings
       
      },
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString()
    };

    // Format the output with line breaks for better readability
    let output = 'Firestore Connection Parameters:\n\n';

    output += `Environment: ${connectionInfo.environment}\n`;
    output += `Using Emulator: ${connectionInfo.isEmulator ? 'Yes' : 'No'}\n`;
    output += `Emulator Host: ${connectionInfo.emulatorHost}\n\n`;
    output += 'Connection Settings:\n';
    output += `  Host: ${connectionInfo.settings.host}\n`;
    output += `Current Time: ${connectionInfo.timestamp}\n`;

    res.type('text/plain').send(output);
    
  } catch (error) {
    console.error('Error getting connection info:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get connection information',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export const printBase = onRequest(async (req: Request, res: Response) => {
  try {
    // Get all collections
    const collections = await db.listCollections();
    const result: Record<string, any[]> = {};
    
    // For each collection, get all documents
    for (const collection of collections) {
      const collectionName = collection.id;
      result[collectionName] = [];
      
      const snapshot = await collection.get();
      for (const doc of snapshot.docs) {
        result[collectionName].push({
          id: doc.id,
          data: doc.data()
        });
      }
    }
    
    // Format the output with line breaks for better readability
    let output = 'Firestore Collections and Documents:\n\n';
    for (const [collectionName, docs] of Object.entries(result)) {
      output += `Collection: ${collectionName}\n`;
      if (docs.length === 0) {
        output += '  (empty)\n';
      } else {
        docs.forEach(doc => {
          output += `  Document ID: ${doc.id}\n`;
          output += `  Data: ${JSON.stringify(doc.data, null, 2)}\n`;
        });
      }
      output += '\n';
    }
    
    res.type('text/plain').send(output);
    
  } catch (error) {
    console.error('Error accessing Firestore:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to access Firestore',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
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
