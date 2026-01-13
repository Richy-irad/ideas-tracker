import { Client, Account, TablesDB } from "appwrite";

// Initialize the Appwrite client.
// Only one instance of Client should be created and shared across the application.
const client = new Client();

client
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT! as string) // Your Appwrite Endpoint
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID! as string); // Your Appwrite Project ID


export const account = new Account(client);
export const tablesDB = new TablesDB(client);

export { ID } from "appwrite";