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
      zenvik_admin_settings: {
        Row: {
          active_job_sources: NonNullable<Json>
          default_provider: string
          fallback_enabled: boolean
          gemini_enabled: boolean
          gemini_model: string
          grok_enabled: boolean
          grok_model: string
          id: boolean
          last_health_check_at: string | null
          openai_enabled: boolean
          openai_model: string
          rate_limit_per_minute: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_job_sources?: NonNullable<Json>
          default_provider?: string
          fallback_enabled?: boolean
          gemini_enabled?: boolean
          gemini_model?: string
          grok_enabled?: boolean
          grok_model?: string
          id?: boolean
          last_health_check_at?: string | null
          openai_enabled?: boolean
          openai_model?: string
          rate_limit_per_minute?: number
          updated_at?: string
        }
        Update: {
          active_job_sources?: NonNullable<Json>
          default_provider?: string
          fallback_enabled?: boolean
          gemini_enabled?: boolean
          gemini_model?: string
          grok_enabled?: boolean
          grok_model?: string
          id?: boolean
          last_health_check_at?: string | null
          openai_enabled?: boolean
          openai_model?: string
          rate_limit_per_minute?: number
          updated_at?: string
        }
        Relationships: []
      }
      zenvik_ai_history: {
        Row: {
          created_at: string
          id: string
          latency_ms: number
          model: string
          operation: string
          prompt_summary: string
          provider: string
          response_summary: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          latency_ms?: number
          model: string
          operation: string
          prompt_summary: string
          provider: string
          response_summary: string
          status: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          latency_ms?: number
          model?: string
          operation?: string
          prompt_summary?: string
          provider?: string
          response_summary?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_audit_logs: {
        Row: {
          actor_user_id: string | null
          category: string
          created_at: string
          id: string
          level: string
          message: string
        }
        ComputedFields: never
        Insert: {
          actor_user_id?: string | null
          category: string
          created_at?: string
          id?: string
          level: string
          message: string
        }
        Update: {
          actor_user_id?: string | null
          category?: string
          created_at?: string
          id?: string
          level?: string
          message?: string
        }
        Relationships: []
      }
      zenvik_discovered_jobs: {
        Row: {
          application_url: string
          category: string
          city: string
          country: string
          data: NonNullable<Json>
          description: string
          discovered_at: string
          employer: string
          employment_type: string
          expires_at: string | null
          external_id: string
          id: string
          location: string
          recipient_email: string | null
          source: string
          sponsorship_status: string
          title: string
          user_id: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          application_url?: string
          category?: string
          city?: string
          country?: string
          data?: NonNullable<Json>
          description?: string
          discovered_at?: string
          employer: string
          employment_type?: string
          expires_at?: string | null
          external_id: string
          id?: string
          location?: string
          recipient_email?: string | null
          source: string
          sponsorship_status?: string
          title: string
          user_id?: string | null
          verification_status?: string
        }
        Update: {
          application_url?: string
          category?: string
          city?: string
          country?: string
          data?: NonNullable<Json>
          description?: string
          discovered_at?: string
          employer?: string
          employment_type?: string
          expires_at?: string | null
          external_id?: string
          id?: string
          location?: string
          recipient_email?: string | null
          source?: string
          sponsorship_status?: string
          title?: string
          user_id?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      zenvik_email_history: {
        Row: {
          application_id: string | null
          company: string | null
          cover_letter_snippet: string
          created_at: string
          cv_content_hash: string
          cv_filename: string
          cv_id: string
          dedup_key: string
          error_reason: string | null
          gmail_message_id: string | null
          gmail_thread_id: string | null
          http_status: number | null
          id: string
          position: string | null
          recipient_email: string
          retry_count: number
          sender_gmail: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          company?: string | null
          cover_letter_snippet?: string
          created_at?: string
          cv_content_hash: string
          cv_filename: string
          cv_id: string
          dedup_key: string
          error_reason?: string | null
          gmail_message_id?: string | null
          gmail_thread_id?: string | null
          http_status?: number | null
          id?: string
          position?: string | null
          recipient_email: string
          retry_count?: number
          sender_gmail: string
          status: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          application_id?: string | null
          company?: string | null
          cover_letter_snippet?: string
          created_at?: string
          cv_content_hash?: string
          cv_filename?: string
          cv_id?: string
          dedup_key?: string
          error_reason?: string | null
          gmail_message_id?: string | null
          gmail_thread_id?: string | null
          http_status?: number | null
          id?: string
          position?: string | null
          recipient_email?: string
          retry_count?: number
          sender_gmail?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_guest_sessions: {
        Row: {
          ai_requests_count: number
          client_fingerprint: string
          cooldown_until: string | null
          created_at: string
          duration_seconds: number
          email_history: NonNullable<Json>
          emails_sent_count: number
          expires_at: string
          guest_id: string
          last_active_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          ai_requests_count?: number
          client_fingerprint: string
          cooldown_until?: string | null
          created_at?: string
          duration_seconds?: number
          email_history?: NonNullable<Json>
          emails_sent_count?: number
          expires_at?: string
          guest_id: string
          last_active_at?: string
          status?: string
        }
        Update: {
          ai_requests_count?: number
          client_fingerprint?: string
          cooldown_until?: string | null
          created_at?: string
          duration_seconds?: number
          email_history?: NonNullable<Json>
          emails_sent_count?: number
          expires_at?: string
          guest_id?: string
          last_active_at?: string
          status?: string
        }
        Relationships: []
      }
      zenvik_health_probes: {
        Row: {
          id: string
          value: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          value: string
        }
        Update: {
          id?: string
          value?: string
        }
        Relationships: []
      }
      zenvik_interview_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          kind: string
          score: number | null
          started_at: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
          score?: number | null
          started_at?: string
          status?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
          score?: number | null
          started_at?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_job_applications: {
        Row: {
          company: string
          cover_letter: string
          created_at: string
          cv_id: string | null
          cv_title: string
          error_reason: string | null
          gmail_message_id: string | null
          gmail_thread_id: string | null
          id: string
          job_id: string | null
          position: string
          recipient_email: string
          sender_gmail: string | null
          sent_at: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company: string
          cover_letter: string
          created_at?: string
          cv_id?: string | null
          cv_title?: string
          error_reason?: string | null
          gmail_message_id?: string | null
          gmail_thread_id?: string | null
          id?: string
          job_id?: string | null
          position: string
          recipient_email: string
          sender_gmail?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          company?: string
          cover_letter?: string
          created_at?: string
          cv_id?: string | null
          cv_title?: string
          error_reason?: string | null
          gmail_message_id?: string | null
          gmail_thread_id?: string | null
          id?: string
          job_id?: string | null
          position?: string
          recipient_email?: string
          sender_gmail?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_job_preferences: {
        Row: {
          employment_types: NonNullable<Json>
          job_categories: NonNullable<Json>
          preferred_cities: NonNullable<Json>
          preferred_countries: NonNullable<Json>
          relocation_support: boolean
          sponsorship_required: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          employment_types?: NonNullable<Json>
          job_categories?: NonNullable<Json>
          preferred_cities?: NonNullable<Json>
          preferred_countries?: NonNullable<Json>
          relocation_support?: boolean
          sponsorship_required?: boolean
          updated_at?: string
          user_id?: string
        }
        Update: {
          employment_types?: NonNullable<Json>
          job_categories?: NonNullable<Json>
          preferred_cities?: NonNullable<Json>
          preferred_countries?: NonNullable<Json>
          relocation_support?: boolean
          sponsorship_required?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_oauth_states: {
        Row: {
          app_deep_link: string | null
          created_at: string
          expires_at: string
          platform: string
          redirect_uri: string
          requested_scopes: NonNullable<Json>
          state_hash: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_deep_link?: string | null
          created_at?: string
          expires_at?: string
          platform?: string
          redirect_uri: string
          requested_scopes?: NonNullable<Json>
          state_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          app_deep_link?: string | null
          created_at?: string
          expires_at?: string
          platform?: string
          redirect_uri?: string
          requested_scopes?: NonNullable<Json>
          state_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      zenvik_personal_ai_memory: {
        Row: {
          content: string
          created_at: string
          data: NonNullable<Json>
          id: string
          kind: string
          memory_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
          memory_key: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
          memory_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_recipes: {
        Row: {
          category: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          name: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_saved_jobs: {
        Row: {
          application_url: string
          city: string
          country: string
          employer: string
          id: string
          job_id: string
          location: string
          recipient_email: string | null
          saved_at: string
          sponsorship_status: string
          title: string
          user_id: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          application_url?: string
          city?: string
          country: string
          employer: string
          id?: string
          job_id: string
          location?: string
          recipient_email?: string | null
          saved_at?: string
          sponsorship_status?: string
          title: string
          user_id?: string
          verification_status?: string
        }
        Update: {
          application_url?: string
          city?: string
          country?: string
          employer?: string
          id?: string
          job_id?: string
          location?: string
          recipient_email?: string | null
          saved_at?: string
          sponsorship_status?: string
          title?: string
          user_id?: string
          verification_status?: string
        }
        Relationships: []
      }
      zenvik_user_cvs: {
        Row: {
          content_sha256: string | null
          created_at: string
          file_name: string
          file_size_bytes: number
          id: string
          is_default: boolean
          mime_type: string
          storage_path: string | null
          target_role: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_sha256?: string | null
          created_at?: string
          file_name: string
          file_size_bytes?: number
          id?: string
          is_default?: boolean
          mime_type?: string
          storage_path?: string | null
          target_role?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content_sha256?: string | null
          created_at?: string
          file_name?: string
          file_size_bytes?: number
          id?: string
          is_default?: boolean
          mime_type?: string
          storage_path?: string | null
          target_role?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_user_gemini_configs: {
        Row: {
          encrypted_api_key: Json | null
          key_masked: string | null
          last_error: string | null
          last_tested_at: string | null
          last_used_at: string | null
          last_verified_at: string | null
          selected_model: string
          status: string
          total_errors: number
          total_requests: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          encrypted_api_key?: Json | null
          key_masked?: string | null
          last_error?: string | null
          last_tested_at?: string | null
          last_used_at?: string | null
          last_verified_at?: string | null
          selected_model?: string
          status?: string
          total_errors?: number
          total_requests?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          encrypted_api_key?: Json | null
          key_masked?: string | null
          last_error?: string | null
          last_tested_at?: string | null
          last_used_at?: string | null
          last_verified_at?: string | null
          selected_model?: string
          status?: string
          total_errors?: number
          total_requests?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_user_gmail_connections: {
        Row: {
          access_token_expires_at: number
          connected_at: string
          daily_limit: number
          daily_quota_date: string
          encrypted_access_token: Json | null
          encrypted_refresh_token: Json | null
          gmail_address: string
          last_error: string | null
          scopes: NonNullable<Json>
          sent_today_count: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token_expires_at?: number
          connected_at?: string
          daily_limit?: number
          daily_quota_date?: string
          encrypted_access_token?: Json | null
          encrypted_refresh_token?: Json | null
          gmail_address: string
          last_error?: string | null
          scopes?: NonNullable<Json>
          sent_today_count?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token_expires_at?: number
          connected_at?: string
          daily_limit?: number
          daily_quota_date?: string
          encrypted_access_token?: Json | null
          encrypted_refresh_token?: Json | null
          gmail_address?: string
          last_error?: string | null
          scopes?: NonNullable<Json>
          sent_today_count?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zenvik_users: {
        Row: {
          auth_provider: string
          created_at: string
          current_country: string
          daily_send_limit: number
          default_cover_letter: string
          default_email_subject: string
          display_name: string
          email: string
          email_verified: boolean
          email_verified_at: string | null
          headline: string
          last_login_at: string
          min_delay_seconds: number
          nationality: string
          phone: string
          setup_completed_at: string | null
          setup_wizard_completed: boolean
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_provider?: string
          created_at?: string
          current_country?: string
          daily_send_limit?: number
          default_cover_letter?: string
          default_email_subject?: string
          display_name?: string
          email: string
          email_verified?: boolean
          email_verified_at?: string | null
          headline?: string
          last_login_at?: string
          min_delay_seconds?: number
          nationality?: string
          phone?: string
          setup_completed_at?: string | null
          setup_wizard_completed?: boolean
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          auth_provider?: string
          created_at?: string
          current_country?: string
          daily_send_limit?: number
          default_cover_letter?: string
          default_email_subject?: string
          display_name?: string
          email?: string
          email_verified?: boolean
          email_verified_at?: string | null
          headline?: string
          last_login_at?: string
          min_delay_seconds?: number
          nationality?: string
          phone?: string
          setup_completed_at?: string | null
          setup_wizard_completed?: boolean
          status?: string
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
      zenvik_consume_oauth_state: {
        Args: { _state_hash: string }
        Returns: {
          app_deep_link: string | null
          created_at: string
          expires_at: string
          platform: string
          redirect_uri: string
          requested_scopes: NonNullable<Json>
          state_hash: string
          used_at: string | null
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "zenvik_oauth_states"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      zenvik_guest_session_valid: {
        Args: { _client_fingerprint: string; _guest_id: string }
        Returns: boolean
      }
      zenvik_health_probe: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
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
