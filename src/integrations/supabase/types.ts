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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          enquiry_type: string
          event_date: string | null
          event_venue: string | null
          guest_count: number | null
          id: string
          message: string
          name: string
          organisation: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          enquiry_type: string
          event_date?: string | null
          event_venue?: string | null
          guest_count?: number | null
          id?: string
          message: string
          name: string
          organisation?: string | null
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          enquiry_type?: string
          event_date?: string | null
          event_venue?: string | null
          guest_count?: number | null
          id?: string
          message?: string
          name?: string
          organisation?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      private_area_members: {
        Row: {
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          unlocked_at?: string
          user_id: string
        }
        Update: {
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      private_area_settings: {
        Row: {
          id: boolean
          passcode_sha256: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          passcode_sha256: string
        }
        Update: {
          id?: boolean
          passcode_sha256?: string
        }
        Relationships: []
      }
      recipes: {
        Row: {
          abv: number | null
          category_id: string | null
          cost_per_serving: number | null
          created_at: string
          difficulty: string
          drink_color: string | null
          flavor_tags: string[]
          garnish: string | null
          glassware: string | null
          ice_type: string | null
          id: string
          image_path: string | null
          ingredients: NonNullable<Json>
          is_favorite: boolean
          name: string
          notes: string | null
          prep_time_minutes: number | null
          selling_price: number | null
          servings: number
          steps: string[]
          technique: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          abv?: number | null
          category_id?: string | null
          cost_per_serving?: number | null
          created_at?: string
          difficulty?: string
          drink_color?: string | null
          flavor_tags?: string[]
          garnish?: string | null
          glassware?: string | null
          ice_type?: string | null
          id?: string
          image_path?: string | null
          ingredients?: NonNullable<Json>
          is_favorite?: boolean
          name: string
          notes?: string | null
          prep_time_minutes?: number | null
          selling_price?: number | null
          servings?: number
          steps?: string[]
          technique?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          abv?: number | null
          category_id?: string | null
          cost_per_serving?: number | null
          created_at?: string
          difficulty?: string
          drink_color?: string | null
          flavor_tags?: string[]
          garnish?: string | null
          glassware?: string | null
          ice_type?: string | null
          id?: string
          image_path?: string | null
          ingredients?: NonNullable<Json>
          is_favorite?: boolean
          name?: string
          notes?: string | null
          prep_time_minutes?: number | null
          selling_price?: number | null
          servings?: number
          steps?: string[]
          technique?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipes_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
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
      zen_agent_state: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_ai_cache: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_ai_conversations: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_ai_messages: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_companies: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_cover_letters: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_cv_documents: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_events: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_family_money: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_finance: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_gmail_tokens: {
        Row: {
          created_at: string
          google_email: string | null
          refresh_token_encrypted: string
          scopes: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          google_email?: string | null
          refresh_token_encrypted: string
          scopes?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          google_email?: string | null
          refresh_token_encrypted?: string
          scopes?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_interview_attempts: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_interview_participants: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_interview_rubric: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_job_applications: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_job_queue: {
        Row: {
          attempts: number
          created_at: string
          id: string
          kind: string
          last_error: string | null
          payload: NonNullable<Json>
          run_after: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          kind: string
          last_error?: string | null
          payload?: NonNullable<Json>
          run_after?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          payload?: NonNullable<Json>
          run_after?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      zen_jobs: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_oauth_states: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          expires_at: string
          state_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: NonNullable<Json>
          expires_at?: string
          state_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          expires_at?: string
          state_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_outbox: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_recipes: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_rejections: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_relapses: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_reports: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_suppression: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_user_settings: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zen_workspace_documents: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          source: string
          source_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          source?: string
          source_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_exists: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      private_area_unlocked: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      unlock_private_area: { Args: { _code: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
