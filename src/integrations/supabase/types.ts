export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_activity_logs: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          amount: number | null
          created_at: string
          details: string | null
          event_type: string
          id: string
          read_at: string | null
          source_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          details?: string | null
          event_type: string
          id?: string
          read_at?: string | null
          source_id?: string | null
          title: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          details?: string | null
          event_type?: string
          id?: string
          read_at?: string | null
          source_id?: string | null
          title?: string
        }
        Relationships: []
      }
      ai_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "ai_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_chat_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          admin_status: string
          application_details: Json | null
          application_status: string
          created_at: string
          email: string | null
          id: string
          message: string
          name: string
          phone: string
          service_key: string | null
        }
        ComputedFields: never
        Insert: {
          admin_status?: string
          application_details?: Json | null
          application_status?: string
          created_at?: string
          email?: string | null
          id?: string
          message: string
          name: string
          phone: string
          service_key?: string | null
        }
        Update: {
          admin_status?: string
          application_details?: Json | null
          application_status?: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string
          service_key?: string | null
        }
        Relationships: []
      }
      courier_requests: {
        Row: {
          created_at: string
          delivery_address: string
          delivery_partner_id: string | null
          id: string
          item_type: string
          notes: string | null
          otp_attempt_count: number
          otp_code: string | null
          otp_expires_at: string | null
          otp_hash: string | null
          otp_last_sent_at: string | null
          pickup_address: string
          quantity: number
          receiver_name: string | null
          receiver_phone: string | null
          sender_name: string
          sender_phone: string
          sender_user_id: string | null
          status: Database["public"]["Enums"]["courier_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_address: string
          delivery_partner_id?: string | null
          id?: string
          item_type: string
          notes?: string | null
          otp_attempt_count?: number
          otp_code?: string | null
          otp_expires_at?: string | null
          otp_hash?: string | null
          otp_last_sent_at?: string | null
          pickup_address: string
          quantity?: number
          receiver_name?: string | null
          receiver_phone?: string | null
          sender_name: string
          sender_phone: string
          sender_user_id?: string | null
          status?: Database["public"]["Enums"]["courier_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivery_address?: string
          delivery_partner_id?: string | null
          id?: string
          item_type?: string
          notes?: string | null
          otp_attempt_count?: number
          otp_code?: string | null
          otp_expires_at?: string | null
          otp_hash?: string | null
          otp_last_sent_at?: string | null
          pickup_address?: string
          quantity?: number
          receiver_name?: string | null
          receiver_phone?: string | null
          sender_name?: string
          sender_phone?: string
          sender_user_id?: string | null
          status?: Database["public"]["Enums"]["courier_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courier_requests_delivery_partner_fk"
            columns: ["delivery_partner_id"]
            isOneToOne: false
            referencedRelation: "delivery_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_partners: {
        Row: {
          address: string | null
          approval_status: string
          created_at: string
          id: string
          is_available: boolean
          name: string
          phone: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          approval_status?: string
          created_at?: string
          id?: string
          is_available?: boolean
          name: string
          phone: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          approval_status?: string
          created_at?: string
          id?: string
          is_available?: boolean
          name?: string
          phone?: string
          user_id?: string | null
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number | null
          created_at: string
          donation_type: string
          donor_address: string | null
          donor_email: string | null
          donor_name: string
          donor_phone: string
          donor_photo_path: string | null
          donor_user_id: string | null
          family_photo_path: string | null
          id: string
          items_description: string | null
          need_id: string | null
          notes: string | null
          orphanage_id: string | null
          photo_consent: boolean
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          donation_type: string
          donor_address?: string | null
          donor_email?: string | null
          donor_name: string
          donor_phone: string
          donor_photo_path?: string | null
          donor_user_id?: string | null
          family_photo_path?: string | null
          id?: string
          items_description?: string | null
          need_id?: string | null
          notes?: string | null
          orphanage_id?: string | null
          photo_consent?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          donation_type?: string
          donor_address?: string | null
          donor_email?: string | null
          donor_name?: string
          donor_phone?: string
          donor_photo_path?: string | null
          donor_user_id?: string | null
          family_photo_path?: string | null
          id?: string
          items_description?: string | null
          need_id?: string | null
          notes?: string | null
          orphanage_id?: string | null
          photo_consent?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donations_need_id_fkey"
            columns: ["need_id"]
            isOneToOne: false
            referencedRelation: "urgent_needs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_orphanage_id_fkey"
            columns: ["orphanage_id"]
            isOneToOne: false
            referencedRelation: "orphanages"
            referencedColumns: ["id"]
          },
        ]
      }
      facility_content: {
        Row: {
          body: string
          content_type: string
          created_at: string
          created_by: string | null
          id: string
          image_url: string | null
          is_published: boolean
          metadata: NonNullable<Json>
          module_key: string
          parent_id: string | null
          position: number
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          content_type: string
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          metadata?: NonNullable<Json>
          module_key: string
          parent_id?: string | null
          position?: number
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          content_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          metadata?: NonNullable<Json>
          module_key?: string
          parent_id?: string | null
          position?: number
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "facility_content_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "facility_content"
            referencedColumns: ["id"]
          },
        ]
      }
      facility_requests: {
        Row: {
          admin_notes: string
          category: string
          created_at: string
          details: string
          document_path: string | null
          id: string
          module_key: string
          request_type: string
          requester_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          category?: string
          created_at?: string
          details?: string
          document_path?: string | null
          id?: string
          module_key: string
          request_type: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string
          category?: string
          created_at?: string
          details?: string
          document_path?: string | null
          id?: string
          module_key?: string
          request_type?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      library_bookmarks: {
        Row: {
          content_id: string
          created_at: string
          id: string
          progress_percent: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          id?: string
          progress_percent?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          content_id?: string
          created_at?: string
          id?: string
          progress_percent?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_bookmarks_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "facility_content"
            referencedColumns: ["id"]
          },
        ]
      }
      login_activity: {
        Row: {
          email: string
          full_name: string | null
          id: string
          provider: string
          signed_in_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email: string
          full_name?: string | null
          id?: string
          provider?: string
          signed_in_at?: string
          user_id: string
        }
        Update: {
          email?: string
          full_name?: string | null
          id?: string
          provider?: string
          signed_in_at?: string
          user_id?: string
        }
        Relationships: []
      }
      orphanages: {
        Row: {
          address: string
          contact_person: string
          created_at: string
          description: string | null
          email: string | null
          id: string
          is_verified: boolean
          name: string
          phone: string
          updated_at: string
          user_id: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          address: string
          contact_person: string
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_verified?: boolean
          name: string
          phone: string
          updated_at?: string
          user_id?: string | null
          verification_status?: string
        }
        Update: {
          address?: string
          contact_person?: string
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_verified?: boolean
          name?: string
          phone?: string
          updated_at?: string
          user_id?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          avatar_url: string | null
          created_at: string
          full_name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_type?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_visits: {
        Row: {
          id: string
          page: string
          visited_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          page?: string
          visited_at?: string
        }
        Update: {
          id?: string
          page?: string
          visited_at?: string
        }
        Relationships: []
      }
      upi_payment_starts: {
        Row: {
          amount: number
          created_at: string
          donor_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          donor_name: string
          id?: string
        }
        Update: {
          amount?: number
          created_at?: string
          donor_name?: string
          id?: string
        }
        Relationships: []
      }
      urgent_needs: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          orphanage_id: string
          priority: string
          quantity_fulfilled: number
          quantity_needed: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description: string
          id?: string
          orphanage_id: string
          priority?: string
          quantity_fulfilled?: number
          quantity_needed?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          orphanage_id?: string
          priority?: string
          quantity_fulfilled?: number
          quantity_needed?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "urgent_needs_orphanage_id_fkey"
            columns: ["orphanage_id"]
            isOneToOne: false
            referencedRelation: "orphanages"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_feedback: {
        Row: {
          created_at: string
          email: string | null
          feedback: string
          id: string
          name: string | null
          rating: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          feedback: string
          id?: string
          name?: string | null
          rating: number
        }
        Update: {
          created_at?: string
          email?: string | null
          feedback?: string
          id?: string
          name?: string | null
          rating?: number
        }
        Relationships: []
      }
      volunteer_registrations: {
        Row: {
          address: string | null
          age: number | null
          created_at: string
          email: string | null
          id: string
          message: string | null
          name: string
          phone: string
          role: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          age?: number | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          name: string
          phone: string
          role: string
        }
        Update: {
          address?: string | null
          age?: number | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          name?: string
          phone?: string
          role?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_my_courier_requests: {
        Args: { _phone: string }
        Returns: {
          created_at: string
          delivery_address: string
          id: string
          item_type: string
          quantity: number
          status: Database["public"]["Enums"]["courier_status"]
          updated_at: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lookup_courier_by_phone: {
        Args: { _phone: string }
        Returns: {
          created_at: string
          delivery_address: string
          delivery_partner_id: string | null
          id: string
          item_type: string
          notes: string | null
          otp_attempt_count: number
          otp_code: string | null
          otp_expires_at: string | null
          otp_hash: string | null
          otp_last_sent_at: string | null
          pickup_address: string
          quantity: number
          receiver_name: string | null
          receiver_phone: string | null
          sender_name: string
          sender_phone: string
          sender_user_id: string | null
          status: Database["public"]["Enums"]["courier_status"]
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "courier_requests"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      verify_delivery_otp: {
        Args: { _otp: string; _request_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      courier_status:
        | "requested"
        | "accepted"
        | "picked_up"
        | "out_for_delivery"
        | "delivered"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      courier_status: [
        "requested",
        "accepted",
        "picked_up",
        "out_for_delivery",
        "delivered",
      ],
    },
  },
} as const
