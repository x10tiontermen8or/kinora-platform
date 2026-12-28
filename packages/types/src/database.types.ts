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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      availability: {
        Row: {
          created_at: string
          day_of_week: string
          id: string
          time_range: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_of_week: string
          id?: string
          time_range: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_of_week?: string
          id?: string
          time_range?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      bounties: {
        Row: {
          created_at: string
          deadline: string | null
          id: string
          prize_amount_inr: number
          required_skills: string[]
          sponsor_name: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deadline?: string | null
          id?: string
          prize_amount_inr: number
          required_skills?: string[]
          sponsor_name: string
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          deadline?: string | null
          id?: string
          prize_amount_inr?: number
          required_skills?: string[]
          sponsor_name?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      bounty_registrations: {
        Row: {
          bounty_id: string
          created_at: string
          id: string
          leader_id: string
          leader_role: string
          status: string
          team_name: string
        }
        ComputedFields: never
        Insert: {
          bounty_id: string
          created_at?: string
          id?: string
          leader_id: string
          leader_role?: string
          status?: string
          team_name: string
        }
        Update: {
          bounty_id?: string
          created_at?: string
          id?: string
          leader_id?: string
          leader_role?: string
          status?: string
          team_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "bounty_registrations_bounty_id_fkey"
            columns: ["bounty_id"]
            isOneToOne: false
            referencedRelation: "bounties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bounty_registrations_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bounty_registrations_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      chapters: {
        Row: {
          city: string
          created_at: string
          id: string
          member_count: number
          name: string
          slug: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          id?: string
          member_count?: number
          name: string
          slug: string
          verified?: boolean
        }
        Update: {
          city?: string
          created_at?: string
          id?: string
          member_count?: number
          name?: string
          slug?: string
          verified?: boolean
        }
        Relationships: []
      }
      contribution_splits: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          mission_id: string
          share_percent: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          mission_id: string
          share_percent: number
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          mission_id?: string
          share_percent?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contribution_splits_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contribution_splits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contribution_splits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      conversation_members: {
        Row: {
          conversation_id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          joined_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      conversations: {
        Row: {
          conversation_type: string
          created_at: string
          exchange_id: string | null
          id: string
          mission_id: string | null
          reference_id: string | null
        }
        ComputedFields: never
        Insert: {
          conversation_type?: string
          created_at?: string
          exchange_id?: string | null
          id?: string
          mission_id?: string | null
          reference_id?: string | null
        }
        Update: {
          conversation_type?: string
          created_at?: string
          exchange_id?: string | null
          id?: string
          mission_id?: string | null
          reference_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: false
            referencedRelation: "exchanges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_transactions: {
        Row: {
          amount: number
          counterparty_id: string | null
          created_at: string
          description: string | null
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          id: string
          idempotency_key: string
          reference_id: string | null
          tx_group_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          counterparty_id?: string | null
          created_at?: string
          description?: string | null
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          id?: string
          idempotency_key: string
          reference_id?: string | null
          tx_group_id: string
          user_id: string
        }
        Update: {
          amount?: number
          counterparty_id?: string | null
          created_at?: string
          description?: string | null
          entry_type?: Database["public"]["Enums"]["ledger_entry_type"]
          id?: string
          idempotency_key?: string
          reference_id?: string | null
          tx_group_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_counterparty_id_fkey"
            columns: ["counterparty_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_transactions_counterparty_id_fkey"
            columns: ["counterparty_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      data_requests: {
        Row: {
          created_at: string
          id: string
          request_type: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          request_type: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          request_type?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      disputes: {
        Row: {
          created_at: string
          exchange_id: string
          id: string
          opened_by: string
          reason: string
          resolution_notes: string | null
          resolved_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exchange_id: string
          id?: string
          opened_by: string
          reason: string
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          exchange_id?: string
          id?: string
          opened_by?: string
          reason?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: false
            referencedRelation: "exchanges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exchange_participants: {
        Row: {
          accepted_at: string | null
          completion_confirmed_at: string | null
          exchange_id: string
          offered_skill_id: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          completion_confirmed_at?: string | null
          exchange_id: string
          offered_skill_id?: string | null
          role?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          completion_confirmed_at?: string | null
          exchange_id?: string
          offered_skill_id?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_participants_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: false
            referencedRelation: "exchanges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_participants_offered_skill_id_fkey"
            columns: ["offered_skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_participants_offered_skill_id_fkey"
            columns: ["offered_skill_id"]
            isOneToOne: false
            referencedRelation: "vw_skill_demand"
            referencedColumns: ["skill_id"]
          },
          {
            foreignKeyName: "exchange_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exchange_requests: {
        Row: {
          created_at: string
          description: string
          exchange_type: Database["public"]["Enums"]["exchange_type"]
          id: string
          proposed_credits: number | null
          receiver_id: string
          sender_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          exchange_type: Database["public"]["Enums"]["exchange_type"]
          id?: string
          proposed_credits?: number | null
          receiver_id: string
          sender_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          exchange_type?: Database["public"]["Enums"]["exchange_type"]
          id?: string
          proposed_credits?: number | null
          receiver_id?: string
          sender_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_requests_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_requests_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "exchange_requests_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_requests_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      exchanges: {
        Row: {
          agreed_credits: number | null
          completed_at: string | null
          created_at: string
          escrow_frozen: boolean
          escrow_released_at: string | null
          exchange_type: Database["public"]["Enums"]["exchange_type"]
          expires_at: string | null
          id: string
          idempotency_key: string | null
          request_id: string | null
          status: Database["public"]["Enums"]["exchange_status"]
          terms: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreed_credits?: number | null
          completed_at?: string | null
          created_at?: string
          escrow_frozen?: boolean
          escrow_released_at?: string | null
          exchange_type: Database["public"]["Enums"]["exchange_type"]
          expires_at?: string | null
          id?: string
          idempotency_key?: string | null
          request_id?: string | null
          status?: Database["public"]["Enums"]["exchange_status"]
          terms?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          agreed_credits?: number | null
          completed_at?: string | null
          created_at?: string
          escrow_frozen?: boolean
          escrow_released_at?: string | null
          exchange_type?: Database["public"]["Enums"]["exchange_type"]
          expires_at?: string | null
          id?: string
          idempotency_key?: string | null
          request_id?: string | null
          status?: Database["public"]["Enums"]["exchange_status"]
          terms?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchanges_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "exchange_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          description: string
          enabled: boolean
          key: string
          rollout_pct: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          enabled?: boolean
          key: string
          rollout_pct?: number
          updated_at?: string
        }
        Update: {
          description?: string
          enabled?: boolean
          key?: string
          rollout_pct?: number
          updated_at?: string
        }
        Relationships: []
      }
      fraud_flags: {
        Row: {
          created_at: string
          details: string
          flag_type: string
          id: string
          severity: string
          status: string
          subject_user_ids: string[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details: string
          flag_type: string
          id?: string
          severity?: string
          status?: string
          subject_user_ids?: string[]
        }
        Update: {
          created_at?: string
          details?: string
          flag_type?: string
          id?: string
          severity?: string
          status?: string
          subject_user_ids?: string[]
        }
        Relationships: []
      }
      job_queue: {
        Row: {
          attempts: number
          created_at: string
          id: string
          idempotency_key: string | null
          job_type: string
          last_error: string | null
          max_attempts: number
          next_run_at: string
          payload: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          idempotency_key?: string | null
          job_type: string
          last_error?: string | null
          max_attempts?: number
          next_run_at?: string
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          idempotency_key?: string | null
          job_type?: string
          last_error?: string | null
          max_attempts?: number
          next_run_at?: string
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      match_recommendations: {
        Row: {
          breakdown: NonNullable<Json>
          candidate_id: string
          created_at: string
          id: string
          reason: string
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          breakdown?: NonNullable<Json>
          candidate_id: string
          created_at?: string
          id?: string
          reason: string
          score: number
          user_id: string
        }
        Update: {
          breakdown?: NonNullable<Json>
          candidate_id?: string
          created_at?: string
          id?: string
          reason?: string
          score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_recommendations_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_recommendations_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "match_recommendations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_recommendations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      mission_members: {
        Row: {
          joined_at: string
          mission_id: string
          role: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          mission_id: string
          role?: string
          status?: string
          user_id: string
        }
        Update: {
          joined_at?: string
          mission_id?: string
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_members_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      mission_tasks: {
        Row: {
          assignee_id: string | null
          created_at: string
          deadline: string | null
          description: string | null
          id: string
          mission_id: string
          proof_artifact_url: string | null
          proof_kind: string | null
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          mission_id: string
          proof_artifact_url?: string | null
          proof_kind?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          mission_id?: string
          proof_artifact_url?: string | null
          proof_kind?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_tasks_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_tasks_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
        ]
      }
      missions: {
        Row: {
          created_at: string
          creator_id: string
          credit_pool: number
          deadline: string | null
          expected_outcome: string | null
          id: string
          max_members: number
          problem_statement: string
          required_skills: string[]
          status: Database["public"]["Enums"]["mission_status"]
          title: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id: string
          credit_pool?: number
          deadline?: string | null
          expected_outcome?: string | null
          id?: string
          max_members?: number
          problem_statement: string
          required_skills?: string[]
          status?: Database["public"]["Enums"]["mission_status"]
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          credit_pool?: number
          deadline?: string | null
          expected_outcome?: string | null
          id?: string
          max_members?: number
          problem_statement?: string
          required_skills?: string[]
          status?: Database["public"]["Enums"]["mission_status"]
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "missions_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missions_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          notification_type: string
          payload: NonNullable<Json>
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          notification_type: string
          payload?: NonNullable<Json>
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          notification_type?: string
          payload?: NonNullable<Json>
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      opportunities: {
        Row: {
          budget_inr: number
          budget_label: string
          created_at: string
          id: string
          kind: string
          location: string
          min_swaps: number
          org: string
          owner_id: string | null
          search_vec: unknown
          skills: string[]
          status: string
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          budget_inr: number
          budget_label: string
          created_at?: string
          id?: string
          kind: string
          location?: string
          min_swaps?: number
          org?: string
          owner_id?: string | null
          search_vec?: never
          skills?: string[]
          status?: string
          summary: string
          title: string
        }
        Update: {
          budget_inr?: number
          budget_label?: string
          created_at?: string
          id?: string
          kind?: string
          location?: string
          min_swaps?: number
          org?: string
          owner_id?: string | null
          search_vec?: never
          skills?: string[]
          status?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      opportunity_applications: {
        Row: {
          applicant_id: string
          created_at: string
          id: string
          opportunity_id: string
          pitch: string
          portfolio_path: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          applicant_id: string
          created_at?: string
          id?: string
          opportunity_id: string
          pitch?: string
          portfolio_path?: string | null
          status?: string
        }
        Update: {
          applicant_id?: string
          created_at?: string
          id?: string
          opportunity_id?: string
          pitch?: string
          portfolio_path?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunity_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "opportunity_applications_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      paid_invoices: {
        Row: {
          gst_rate_pct: number
          id: string
          invoice_number: string
          issued_at: string
          project_id: string
          subtotal_minor: number
          tax_minor: number
          total_minor: number
        }
        ComputedFields: never
        Insert: {
          gst_rate_pct?: number
          id?: string
          invoice_number: string
          issued_at?: string
          project_id: string
          subtotal_minor: number
          tax_minor: number
          total_minor: number
        }
        Update: {
          gst_rate_pct?: number
          id?: string
          invoice_number?: string
          issued_at?: string
          project_id?: string
          subtotal_minor?: number
          tax_minor?: number
          total_minor?: number
        }
        Relationships: [
          {
            foreignKeyName: "paid_invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "paid_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      paid_milestones: {
        Row: {
          amount_minor: number
          created_at: string
          deliverable_url: string | null
          due_date: string | null
          id: string
          notes: string | null
          project_id: string
          released_at: string | null
          status: string
          submitted_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          created_at?: string
          deliverable_url?: string | null
          due_date?: string | null
          id?: string
          notes?: string | null
          project_id: string
          released_at?: string | null
          status?: string
          submitted_at?: string | null
          title: string
        }
        Update: {
          amount_minor?: number
          created_at?: string
          deliverable_url?: string | null
          due_date?: string | null
          id?: string
          notes?: string | null
          project_id?: string
          released_at?: string | null
          status?: string
          submitted_at?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "paid_milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "paid_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      paid_projects: {
        Row: {
          builder_id: string | null
          client_id: string
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          opportunity_id: string | null
          platform_fee_bps: number
          provider_order_id: string | null
          scope: string
          status: string
          title: string
          total_amount_minor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          builder_id?: string | null
          client_id: string
          created_at?: string
          currency?: string
          id?: string
          idempotency_key?: string | null
          opportunity_id?: string | null
          platform_fee_bps?: number
          provider_order_id?: string | null
          scope: string
          status?: string
          title: string
          total_amount_minor: number
          updated_at?: string
        }
        Update: {
          builder_id?: string | null
          client_id?: string
          created_at?: string
          currency?: string
          id?: string
          idempotency_key?: string | null
          opportunity_id?: string | null
          platform_fee_bps?: number
          provider_order_id?: string | null
          scope?: string
          status?: string
          title?: string
          total_amount_minor?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paid_projects_builder_id_fkey"
            columns: ["builder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paid_projects_builder_id_fkey"
            columns: ["builder_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "paid_projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paid_projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "paid_projects_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          collaboration_mode: string
          country_code: string | null
          created_at: string
          email_verified: boolean
          full_name: string
          goals: string[]
          id: string
          is_admin: boolean
          location: string | null
          onboarding_completed_at: string | null
          updated_at: string
          username: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          collaboration_mode?: string
          country_code?: string | null
          created_at?: string
          email_verified?: boolean
          full_name: string
          goals?: string[]
          id: string
          is_admin?: boolean
          location?: string | null
          onboarding_completed_at?: string | null
          updated_at?: string
          username: string
          verified?: boolean
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          collaboration_mode?: string
          country_code?: string | null
          created_at?: string
          email_verified?: boolean
          full_name?: string
          goals?: string[]
          id?: string
          is_admin?: boolean
          location?: string | null
          onboarding_completed_at?: string | null
          updated_at?: string
          username?: string
          verified?: boolean
        }
        Relationships: []
      }
      proof_verifications: {
        Row: {
          artifact_url: string
          id: string
          metadata: NonNullable<Json>
          mission_task_id: string | null
          provider: string
          user_id: string
          verified_at: string
          verified_status: string | null
          verified_title: string | null
        }
        ComputedFields: never
        Insert: {
          artifact_url: string
          id?: string
          metadata?: NonNullable<Json>
          mission_task_id?: string | null
          provider: string
          user_id: string
          verified_at?: string
          verified_status?: string | null
          verified_title?: string | null
        }
        Update: {
          artifact_url?: string
          id?: string
          metadata?: NonNullable<Json>
          mission_task_id?: string | null
          provider?: string
          user_id?: string
          verified_at?: string
          verified_status?: string | null
          verified_title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proof_verifications_mission_task_id_fkey"
            columns: ["mission_task_id"]
            isOneToOne: false
            referencedRelation: "mission_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proof_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proof_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      reconciliation_runs: {
        Row: {
          details: NonNullable<Json>
          id: string
          mismatches_found: number
          negative_balances: number
          run_at: string
          status: string
          unbalanced_groups: number
          wallets_checked: number
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          id?: string
          mismatches_found?: number
          negative_balances?: number
          run_at?: string
          status: string
          unbalanced_groups?: number
          wallets_checked?: number
        }
        Update: {
          details?: NonNullable<Json>
          id?: string
          mismatches_found?: number
          negative_balances?: number
          run_at?: string
          status?: string
          unbalanced_groups?: number
          wallets_checked?: number
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          invitee_id: string | null
          inviter_id: string
          referral_code: string
          reward_granted: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invitee_id?: string | null
          inviter_id: string
          referral_code: string
          reward_granted?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          invitee_id?: string | null
          inviter_id?: string
          referral_code?: string
          reward_granted?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "referrals_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "referrals_inviter_id_fkey"
            columns: ["inviter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_inviter_id_fkey"
            columns: ["inviter_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          status: string
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id: string
          status?: string
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          status?: string
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      reviews: {
        Row: {
          collaboration: number
          comment: string | null
          communication: number
          created_at: string
          exchange_id: string
          id: string
          is_blind: boolean
          reliability: number
          reveal_at: string
          reviewee_id: string
          reviewer_id: string
          skill_usefulness: number
          task_completion: number
          verification_tag: string | null
        }
        ComputedFields: never
        Insert: {
          collaboration: number
          comment?: string | null
          communication: number
          created_at?: string
          exchange_id: string
          id?: string
          is_blind?: boolean
          reliability: number
          reveal_at?: string
          reviewee_id: string
          reviewer_id: string
          skill_usefulness: number
          task_completion: number
          verification_tag?: string | null
        }
        Update: {
          collaboration?: number
          comment?: string | null
          communication?: number
          created_at?: string
          exchange_id?: string
          id?: string
          is_blind?: boolean
          reliability?: number
          reveal_at?: string
          reviewee_id?: string
          reviewer_id?: string
          skill_usefulness?: number
          task_completion?: number
          verification_tag?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: false
            referencedRelation: "exchanges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      session_rooms: {
        Row: {
          agenda: NonNullable<Json>
          created_at: string
          duration_minutes: number
          ended_at: string | null
          exchange_id: string
          id: string
          shared_notes: string
          started_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agenda?: NonNullable<Json>
          created_at?: string
          duration_minutes?: number
          ended_at?: string | null
          exchange_id: string
          id?: string
          shared_notes?: string
          started_at?: string | null
          updated_at?: string
        }
        Update: {
          agenda?: NonNullable<Json>
          created_at?: string
          duration_minutes?: number
          ended_at?: string | null
          exchange_id?: string
          id?: string
          shared_notes?: string
          started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_rooms_exchange_id_fkey"
            columns: ["exchange_id"]
            isOneToOne: true
            referencedRelation: "exchanges"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_drops: {
        Row: {
          created_at: string
          credit_reward: number
          ends_at: string
          id: string
          prompt: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit_reward?: number
          ends_at: string
          id?: string
          prompt: string
          title: string
        }
        Update: {
          created_at?: string
          credit_reward?: number
          ends_at?: string
          id?: string
          prompt?: string
          title?: string
        }
        Relationships: []
      }
      skills: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      task_submissions: {
        Row: {
          created_at: string
          file_url: string | null
          id: string
          notes: string | null
          reviewed_by: string | null
          status: string
          task_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_url?: string | null
          id?: string
          notes?: string | null
          reviewed_by?: string | null
          status?: string
          task_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_url?: string | null
          id?: string
          notes?: string | null
          reviewed_by?: string | null
          status?: string
          task_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "task_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "mission_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      telemetry_events: {
        Row: {
          created_at: string
          event_name: string
          id: string
          props: NonNullable<Json>
          route: string
          session_anon_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_name: string
          id?: string
          props?: NonNullable<Json>
          route?: string
          session_anon_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_name?: string
          id?: string
          props?: NonNullable<Json>
          route?: string
          session_anon_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telemetry_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telemetry_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_skills: {
        Row: {
          created_at: string
          direction: Database["public"]["Enums"]["skill_direction"]
          evidence_url: string | null
          experience_description: string | null
          id: string
          proficiency: number
          skill_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: Database["public"]["Enums"]["skill_direction"]
          evidence_url?: string | null
          experience_description?: string | null
          id?: string
          proficiency: number
          skill_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          direction?: Database["public"]["Enums"]["skill_direction"]
          evidence_url?: string | null
          experience_description?: string | null
          id?: string
          proficiency?: number
          skill_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "vw_skill_demand"
            referencedColumns: ["skill_id"]
          },
          {
            foreignKeyName: "user_skills_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_skills_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          event_id: string
          id: string
          payload_hash: string
          provider: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          payload_hash: string
          provider: string
          received_at?: string
        }
        Update: {
          event_id?: string
          id?: string
          payload_hash?: string
          provider?: string
          received_at?: string
        }
        Relationships: []
      }
      workspace_requests: {
        Row: {
          created_at: string
          id: string
          kind: string
          request_type: string
          requested_name: string | null
          requester_id: string
          status: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          request_type: string
          requested_name?: string | null
          requester_id: string
          status?: string
          workspace_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          request_type?: string
          requested_name?: string | null
          requester_id?: string
          status?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workspace_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "workspace_requests_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          id: string
          is_private: boolean
          kind: string
          name: string
          owner_id: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_private?: boolean
          kind?: string
          name: string
          owner_id?: string | null
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          is_private?: boolean
          kind?: string
          name?: string
          owner_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspaces_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      vw_exchange_funnel: {
        Row: {
          exchange_type: Database["public"]["Enums"]["exchange_type"] | null
          status: Database["public"]["Enums"]["exchange_status"] | null
          total_credits_volume: number | null
          total_exchanges: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_skill_demand: {
        Row: {
          category: string | null
          demand_supply_ratio: number | null
          need_count: number | null
          offer_count: number | null
          skill_id: string | null
          skill_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vw_unique_trust_partners: {
        Row: {
          total_completed_exchanges: number | null
          unique_completed_partners: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "exchange_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vw_user_reputation_summary"
            referencedColumns: ["user_id"]
          },
        ]
      }
      vw_user_reputation_summary: {
        Row: {
          communication_100: number | null
          full_name: string | null
          location: string | null
          reliability_100: number | null
          review_count: number | null
          trust_score_100: number | null
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      accept_exchange_request: {
        Args: { p_idempotency_key?: string; p_request_id: string }
        Returns: string
      }
      admin_decide_workspace_request: {
        Args: { p_decision: string; p_request_id: string }
        Returns: Json
      }
      admin_resolve_fraud_flag: {
        Args: { p_flag_id: string; p_status: string }
        Returns: Json
      }
      admin_resolve_paid_milestone: {
        Args: { p_milestone_id: string; p_notes?: string; p_resolution: string }
        Returns: Json
      }
      admin_set_feature_flag: {
        Args: { p_enabled: boolean; p_key: string; p_rollout_pct?: number }
        Returns: Json
      }
      advance_paid_milestone: {
        Args: {
          p_action: string
          p_deliverable_url?: string
          p_milestone_id: string
          p_notes?: string
        }
        Returns: Json
      }
      assign_paid_project_builder: {
        Args: { p_builder_username: string; p_project_id: string }
        Returns: Json
      }
      cancel_exchange: {
        Args: { p_exchange_id: string; p_idempotency_key?: string }
        Returns: string
      }
      claim_referral_bonus: { Args: { p_referral_code: string }; Returns: Json }
      confirm_exchange_completion: {
        Args: { p_exchange_id: string; p_idempotency_key?: string }
        Returns: string
      }
      convert_application_to_escrow: {
        Args: { p_application_id: string; p_idempotency_key?: string }
        Returns: Json
      }
      create_paid_project_with_milestones: {
        Args: {
          p_builder_username?: string
          p_idempotency_key?: string
          p_milestones?: Json
          p_opportunity_id?: string
          p_scope: string
          p_title: string
        }
        Returns: Json
      }
      dispute_exchange: {
        Args: {
          p_exchange_id: string
          p_idempotency_key?: string
          p_reason: string
        }
        Returns: string
      }
      expire_stale_exchanges: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      export_my_data: { Args: Record<PropertyKey, never>; Returns: Json }
      get_ecosystem_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_or_create_direct_conversation: {
        Args: { p_other_user_id: string }
        Returns: string
      }
      get_or_create_my_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      reconcile_credit_ledger: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      run_anti_sybil_scan: { Args: Record<PropertyKey, never>; Returns: Json }
      search_opportunities: {
        Args: {
          p_cursor?: string
          p_kind?: string
          p_limit?: number
          p_query?: string
        }
        Returns: {
          budget_inr: number
          budget_label: string
          created_at: string
          id: string
          kind: string
          location: string
          min_swaps: number
          org: string
          owner_id: string
          skills: string[]
          summary: string
          title: string
        }[]
      }
      transfer_credits_by_username: {
        Args: {
          p_amount: number
          p_description?: string
          p_idempotency_key: string
          p_recipient_username: string
        }
        Returns: Json
      }
      update_opportunity_application_status: {
        Args: { p_application_id: string; p_status: string }
        Returns: Json
      }
    }
    Enums: {
      exchange_status:
        | "PENDING"
        | "ACCEPTED"
        | "ACTIVE"
        | "SUBMITTED"
        | "COMPLETED"
        | "DISPUTED"
        | "CANCELLED"
        | "PARTIAL"
        | "DECLINED"
        | "EXPIRED"
        | "NO_SHOW"
      exchange_type: "DIRECT" | "CREDIT" | "CIRCULAR" | "MISSION"
      ledger_entry_type:
        | "GRANT"
        | "EXCHANGE_EARN"
        | "EXCHANGE_SPEND"
        | "MISSION_REWARD"
        | "REFUND"
        | "ADJUSTMENT"
      mission_status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "ARCHIVED"
      skill_direction: "OFFER" | "NEED"
      task_status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE"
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
      exchange_status: [
        "PENDING",
        "ACCEPTED",
        "ACTIVE",
        "SUBMITTED",
        "COMPLETED",
        "DISPUTED",
        "CANCELLED",
        "PARTIAL",
        "DECLINED",
        "EXPIRED",
        "NO_SHOW",
      ],
      exchange_type: ["DIRECT", "CREDIT", "CIRCULAR", "MISSION"],
      ledger_entry_type: [
        "GRANT",
        "EXCHANGE_EARN",
        "EXCHANGE_SPEND",
        "MISSION_REWARD",
        "REFUND",
        "ADJUSTMENT",
      ],
      mission_status: ["OPEN", "IN_PROGRESS", "COMPLETED", "ARCHIVED"],
      skill_direction: ["OFFER", "NEED"],
      task_status: ["TODO", "IN_PROGRESS", "REVIEW", "DONE"],
    },
  },
} as const
