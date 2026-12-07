
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "area": {
                  Row: {
                    "id": string,"key": Database["public"]['Enums']["area_key"],"name": string,"sort": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"key": Database["public"]['Enums']["area_key"],"name": string,"sort": number,"user_id"?: string
                  }
                  Update: {
                    "id"?: string,"key"?: Database["public"]['Enums']["area_key"],"name"?: string,"sort"?: number,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"checkin": {
                  Row: {
                    "created_at": string,"date": string,"external_id": string | null,"goal_id": string,"id": string,"source": Database["public"]['Enums']["checkin_source"],"user_id": string,"value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"date": string,"external_id"?: string | null,"goal_id": string,"id"?: string,"source"?: Database["public"]['Enums']["checkin_source"],"user_id"?: string,"value"?: number
                  }
                  Update: {
                    "created_at"?: string,"date"?: string,"external_id"?: string | null,"goal_id"?: string,"id"?: string,"source"?: Database["public"]['Enums']["checkin_source"],"user_id"?: string,"value"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "checkin_goal_id_user_id_fkey"
      columns: ["goal_id","user_id"]
isOneToOne: false
      referencedRelation: "goal"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"entry": {
                  Row: {
                    "ai_summary": string | null,"created_at": string,"id": string,"kind": Database["public"]['Enums']["entry_kind"],"raw_text": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_summary"?: string | null,"created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["entry_kind"],"raw_text": string,"user_id"?: string
                  }
                  Update: {
                    "ai_summary"?: string | null,"created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["entry_kind"],"raw_text"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"goal": {
                  Row: {
                    "area_id": string | null,"cadence": Json | null,"composted_at": string | null,"created_at": string,"entry_id": string | null,"id": string,"metric": string | null,"status": Database["public"]['Enums']["goal_status"],"target_value": number | null,"title": string,"type": Database["public"]['Enums']["goal_type"] | null,"unit": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area_id"?: string | null,"cadence"?: Json | null,"composted_at"?: string | null,"created_at"?: string,"entry_id"?: string | null,"id"?: string,"metric"?: string | null,"status"?: Database["public"]['Enums']["goal_status"],"target_value"?: number | null,"title": string,"type"?: Database["public"]['Enums']["goal_type"] | null,"unit"?: string | null,"user_id"?: string
                  }
                  Update: {
                    "area_id"?: string | null,"cadence"?: Json | null,"composted_at"?: string | null,"created_at"?: string,"entry_id"?: string | null,"id"?: string,"metric"?: string | null,"status"?: Database["public"]['Enums']["goal_status"],"target_value"?: number | null,"title"?: string,"type"?: Database["public"]['Enums']["goal_type"] | null,"unit"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "goal_area_id_user_id_fkey"
      columns: ["area_id","user_id"]
isOneToOne: false
      referencedRelation: "area"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "goal_entry_id_user_id_fkey"
      columns: ["entry_id","user_id"]
isOneToOne: false
      referencedRelation: "entry"
      referencedColumns: ["id","user_id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "save_brain_dump":
{ Args: { "p_items": Json,"p_raw_text": string,"p_summary": string }; Returns: {
              "area_id": string | null,
"cadence": Json | null,
"composted_at": string | null,
"created_at": string,
"entry_id": string | null,
"id": string,
"metric": string | null,
"status": Database["public"]['Enums']["goal_status"],
"target_value": number | null,
"title": string,
"type": Database["public"]['Enums']["goal_type"] | null,
"unit": string | null,
"user_id": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "goal"
        isOneToOne: false
        isSetofReturn: true
      } }
          }
          Enums: {
            "area_key": "body"|"money"|"people"|"travel"|"work"|"projects","checkin_source": "manual"|"health"|"calendar","entry_kind": "dump"|"journal","goal_status": "seed"|"growing"|"bloomed"|"composted","goal_type": "habit"|"target"|"milestone"|"project"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "area_key": ["body", "money", "people", "travel", "work", "projects"],"checkin_source": ["manual", "health", "calendar"],"entry_kind": ["dump", "journal"],"goal_status": ["seed", "growing", "bloomed", "composted"],"goal_type": ["habit", "target", "milestone", "project"]
          }
        }
} as const
