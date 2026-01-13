// hooks/useIdeas.ts

import { useState, useEffect } from "react";
import { ID, Query, Permission, Role, type Models } from "appwrite";
import { tablesDB } from "@/lib/appwrite";

const databaseId = process.env.NEXT_PUBLIC_DATABASE_ID as string;
const tableId = process.env.NEXT_PUBLIC_TABLE_ID as string;
const queryLimit = 10;

interface Idea extends Models.Row {
  title: string;
  description: string;
  userId: string;
}

export function useIdeas() {
  const [current, setCurrent] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);

  // fetch the 10 most recent ideas from the database
  const fetch = async (): Promise<void> => {
    try {
      const response = await tablesDB.listRows({
        databaseId,
        tableId,
        queries: [Query.orderDesc("$createdAt"), Query.limit(queryLimit)],
      });
      setCurrent(response.rows as Idea[]);
    } catch (error) {
      console.error("Error fetching ideas:", error);
    } finally {
      setLoading(false);
    }
  };

  // add new idea to the database
  const add = async (
    idea: Omit<Idea, "$id" | "$createdAt" | "$updatedAt" | "$permissions">
  ): Promise<void> => {
    try {
      const response = await tablesDB.createRow({
        databaseId,
        tableId,
        rowId: ID.unique(),
        data: idea,
        permissions: [
          Permission.read(Role.any()),
          Permission.update(Role.user(idea.userId)),
          Permission.delete(Role.user(idea.userId)),
        ],
      });
      setCurrent((prevIdeas) => [
        response as Idea,
        ...prevIdeas.slice(0, queryLimit),
      ]);
    } catch (error) {
      console.error("Error adding idea:", error);
    }
  };

  const remove = async (id: string): Promise<void> => {
    try {
      await tablesDB.deleteRow({ databaseId, tableId, rowId: id });
      await fetch(); // Refetch ideas to ensure we have 10 items
    } catch (error) {
      console.error("Error deleting idea:", error);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  return {
    current,
    loading,
    add,
    fetch,
    remove,
  };
}
