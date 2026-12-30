// Matches supabase/migrations. After changing the database, regenerate with:
//   npm run db:types

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Insert, Update, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationships;
};

export type Database = {
  public: {
    Tables: {
      connect_messages: Table<
        { id: string; name: string; email: string; phone: string | null; message: string; created_at: string },
        { name: string; email: string; phone?: string | null; message: string },
        never
      >;
      events: Table<
        {
          id: string;
          title: string;
          body: string;
          language: string;
          translations: Json;
          weekday: number | null;
          event_date: string | null;
          start_time: string;
          end_time: string | null;
          created_at: string;
        },
        {
          title: string;
          body?: string;
          language?: string;
          translations?: Json;
          weekday?: number | null;
          event_date?: string | null;
          start_time: string;
          end_time?: string | null;
        },
        {
          title?: string;
          body?: string;
          language?: string;
          translations?: Json;
          weekday?: number | null;
          event_date?: string | null;
          start_time?: string;
          end_time?: string | null;
        },
        []
      >;
      sermons: Table<
        { id: string; youtube_id: string | null; link: string | null; title: string; preached_on: string; created_at: string },
        { youtube_id?: string | null; link?: string | null; title: string; preached_on: string },
        { youtube_id?: string | null; link?: string | null; title?: string; preached_on?: string },
        []
      >;
      profiles: Table<
        { id: string; full_name: string; role: Database["public"]["Enums"]["member_role"]; created_at: string },
        never,
        { full_name?: string }
      >;
      groups: Table<{ id: string; slug: string; name: string }, never, never>;
      group_members: Table<
        { group_id: string; profile_id: string },
        { group_id: string },
        never,
        [
          {
            foreignKeyName: "group_members_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
        ]
      >;
      announcements: Table<
        {
          id: string;
          title: string;
          body: string;
          category: Database["public"]["Enums"]["announcement_category"];
          group_id: string | null;
          event_at: string | null;
          status: Database["public"]["Enums"]["announcement_status"];
          author_id: string | null;
          language: string;
          translations: Json;
          created_at: string;
          updated_at: string;
        },
        {
          title: string;
          body?: string;
          category?: Database["public"]["Enums"]["announcement_category"];
          group_id?: string | null;
          event_at?: string | null;
          status?: Database["public"]["Enums"]["announcement_status"];
          language?: string;
          translations?: Json;
        },
        {
          title?: string;
          body?: string;
          category?: Database["public"]["Enums"]["announcement_category"];
          group_id?: string | null;
          event_at?: string | null;
          status?: Database["public"]["Enums"]["announcement_status"];
          language?: string;
          translations?: Json;
        },
        [
          {
            foreignKeyName: "announcements_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
        ]
      >;
      announcement_media: Table<
        {
          id: string;
          announcement_id: string;
          kind: Database["public"]["Enums"]["media_kind"];
          storage_path: string | null;
          instagram_url: string | null;
          position: number;
        },
        {
          announcement_id: string;
          kind: Database["public"]["Enums"]["media_kind"];
          storage_path?: string | null;
          instagram_url?: string | null;
          position?: number;
        },
        never,
        [
          {
            foreignKeyName: "announcement_media_announcement_id_fkey";
            columns: ["announcement_id"];
            isOneToOne: false;
            referencedRelation: "announcements";
            referencedColumns: ["id"];
          },
        ]
      >;
    };
    Views: Record<never, never>;
    Functions: {
      set_member_role: {
        Args: { member_id: string; new_role: Database["public"]["Enums"]["member_role"] };
        Returns: undefined;
      };
    };
    Enums: {
      member_role: "member" | "leader" | "admin";
      announcement_category: "general" | "service" | "event" | "birthday" | "rehearsal";
      announcement_status: "pending" | "published";
      media_kind: "audio" | "video" | "instagram";
    };
    CompositeTypes: Record<never, never>;
  };
};
