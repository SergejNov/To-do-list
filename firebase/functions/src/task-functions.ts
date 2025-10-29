// import { onRequest } from 'firebase-functions/v2/https';
// import { Request, Response } from 'express';
// import { db } from './index';

// interface Task {
//   id: string;
//   content: string;
//   completed: boolean;
//   index: number;
//   createdAt: string;
//   updatedAt: string;
// }

// // Helper function to handle responses
// const handleResponse = async <T>(
//   res: Response,
//   status: number,
//   data: T
// ): Promise<void> => {
//   res.status(status).json(data);
// };

// // Get all tasks for a specific list
// export const getTasks = onRequest(async (req: Request, res: Response) => {
//   try {
//     const { list_id } = req.query;
    
//     if (!list_id) {
//       await handleResponse(res, 400, {
//         status: 'error',
//         message: 'list_id is required'
//       });
//       return;
//     }

//     const listRef = db.collection('lists').doc(list_id as string);
//     const listDoc = await listRef.get();

//     if (!listDoc.exists) {
//       await handleResponse(res, 404, {
//         status: 'error',
//         message: 'List not found'
//       });
//       return;
//     }

//     const tasksRef = listRef.collection('tasks');
//     const snapshot = await tasksRef.orderBy('index').get();
    
//     const tasks = snapshot.docs.map(doc => ({
//       id: doc.id,
//       ...doc.data()
//     } as Task));

//     await handleResponse(res, 200, {
//       status: 'success',
//       data: tasks
//     });
    
//   } catch (error: unknown) {
//     const errorMessage = error instanceof Error ? error.message : 'Unknown error';
//     console.error('Error getting tasks:', error);
//     await handleResponse(res, 500, {
//       status: 'error',
//       message: 'Failed to get tasks',
//       error: errorMessage
//     });
//   }
// });

// // Add a new task to a specific list
// export const addTask = onRequest(async (req: Request, res: Response) => {
//   try {
//     const { list_id, content } = req.body;
    
//     if (!list_id || !content) {
//       await handleResponse(res, 400, {
//         status: 'error',
//         message: 'list_id and content are required'
//       });
//       return;
//     }

//     const listRef = db.collection('lists').doc(list_id);
//     const listDoc = await listRef.get();

//     if (!listDoc.exists) {
//       await handleResponse(res, 404, {
//         status: 'error',
//         message: 'List not found'
//       });
//       return;
//     }

//     const tasksSnapshot = await listRef.collection('tasks').orderBy('index', 'desc').limit(1).get();
//     const newIndex = tasksSnapshot.empty ? 0 : (tasksSnapshot.docs[0].data().index as number) + 1;

//     const newTask: Omit<Task, 'id'> = {
//       content,
//       completed: false,
//       index: newIndex,
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString()
//     };

//     const taskRef = await listRef.collection('tasks').add(newTask);

//     await handleResponse(res, 201, {
//       status: 'success',
//       data: {
//         id: taskRef.id,
//         ...newTask
//       }
//     });
    
//   } catch (error: unknown) {
//     const errorMessage = error instanceof Error ? error.message : 'Unknown error';
//     console.error('Error adding task:', error);
//     await handleResponse(res, 500, {
//       status: 'error',
//       message: 'Failed to add task',
//       error: errorMessage
//     });
//   }
// });

// // Delete a task from a specific list by its index
// export const deleteTask = onRequest(async (req: Request, res: Response) => {
//   try {
//     const { list_id, task_index } = req.body;
    
//     if (list_id === undefined || task_index === undefined) {
//       await handleResponse(res, 400, {
//         status: 'error',
//         message: 'list_id and task_index are required'
//       });
//       return;
//     }

//     const listRef = db.collection('lists').doc(list_id);
//     const listDoc = await listRef.get();

//     if (!listDoc.exists) {
//       await handleResponse(res, 404, {
//         status: 'error',
//         message: 'List not found'
//       });
//       return;
//     }

//     const tasksSnapshot = await listRef.collection('tasks')
//       .where('index', '==', task_index)
//       .limit(1)
//       .get();

//     if (tasksSnapshot.empty) {
//       await handleResponse(res, 404, {
//         status: 'error',
//         message: 'Task not found with the specified index'
//       });
//       return;
//     }

//     const taskDoc = tasksSnapshot.docs[0];
//     await taskDoc.ref.delete();

//     const batch = db.batch();
//     const tasksToUpdate = await listRef.collection('tasks')
//       .where('index', '>', task_index)
//       .get();

//     tasksToUpdate.forEach(doc => {
//       batch.update(doc.ref, { 
//         index: (doc.data().index as number) - 1,
//         updatedAt: new Date().toISOString()
//       });
//     });

//     await batch.commit();

//     await handleResponse(res, 200, {
//       status: 'success',
//       message: 'Task deleted successfully'
//     });
    
//   } catch (error: unknown) {
//     const errorMessage = error instanceof Error ? error.message : 'Unknown error';
//     console.error('Error deleting task:', error);
//     await handleResponse(res, 500, {
//       status: 'error',
//       message: 'Failed to delete task',
//       error: errorMessage
//     });
//   }
// });
