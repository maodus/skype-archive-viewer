export type SqlValue = string | number | null;

export type SqlExecResult = {
  columns: string[];
  values: SqlValue[][];
};

export type SqlJsDatabase = {
  exec: (sql: string, params?: SqlValue[]) => SqlExecResult[];
};

export type Conversation = {
  id: number;
  name: string;
};

export type Message = {
  ts: number;
  author: string | null;
  name: string | null;
  text: string;
  mine: boolean;
};

export type Participant = string;
