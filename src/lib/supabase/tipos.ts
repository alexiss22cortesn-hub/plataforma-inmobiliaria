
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
            "ambientes": {
                  Row: {
                    "id": string,"inmobiliaria_id": string,"nombre": string,"orden": number,"pos_x": number | null,"pos_y": number | null,"propiedad_id": string,"tipo": Database["public"]['Enums']["tipo_ambiente_t"]
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"inmobiliaria_id": string,"nombre": string,"orden": number,"pos_x"?: number | null,"pos_y"?: number | null,"propiedad_id": string,"tipo": Database["public"]['Enums']["tipo_ambiente_t"]
                  }
                  Update: {
                    "id"?: string,"inmobiliaria_id"?: string,"nombre"?: string,"orden"?: number,"pos_x"?: number | null,"pos_y"?: number | null,"propiedad_id"?: string,"tipo"?: Database["public"]['Enums']["tipo_ambiente_t"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "ambientes_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ambientes_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ambientes_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "propiedades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ambientes_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "v_catalogo"
      referencedColumns: ["id"]
    }
                  ]
                },"comunas": {
                  Row: {
                    "id": number,"nombre": string,"region": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": number,"nombre": string,"region": string
                  }
                  Update: {
                    "id"?: number,"nombre"?: string,"region"?: string
                  }
                  Relationships: [
                    
                  ]
                },"consultas": {
                  Row: {
                    "atendida": boolean,"atendida_en": string | null,"atendida_por": string | null,"consentimiento": boolean,"creado_en": string,"email": string | null,"id": string,"inmobiliaria_id": string,"mensaje": string | null,"nombre": string,"propiedad_id": string | null,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "atendida"?: boolean,"atendida_en"?: string | null,"atendida_por"?: string | null,"consentimiento": boolean,"creado_en"?: string,"email"?: string | null,"id"?: string,"inmobiliaria_id": string,"mensaje"?: string | null,"nombre": string,"propiedad_id"?: string | null,"telefono"?: string | null
                  }
                  Update: {
                    "atendida"?: boolean,"atendida_en"?: string | null,"atendida_por"?: string | null,"consentimiento"?: boolean,"creado_en"?: string,"email"?: string | null,"id"?: string,"inmobiliaria_id"?: string,"mensaje"?: string | null,"nombre"?: string,"propiedad_id"?: string | null,"telefono"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "consultas_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consultas_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consultas_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "propiedades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "consultas_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "v_catalogo"
      referencedColumns: ["id"]
    }
                  ]
                },"eventos_contacto": {
                  Row: {
                    "canal": string,"creado_en": string,"id": number,"inmobiliaria_id": string,"propiedad_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "canal": string,"creado_en"?: string,"id"?: never,"inmobiliaria_id": string,"propiedad_id": string
                  }
                  Update: {
                    "canal"?: string,"creado_en"?: string,"id"?: never,"inmobiliaria_id"?: string,"propiedad_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "eventos_contacto_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_contacto_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_contacto_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "propiedades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_contacto_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "v_catalogo"
      referencedColumns: ["id"]
    }
                  ]
                },"eventos_estado": {
                  Row: {
                    "creado_en": string,"estado_anterior": Database["public"]['Enums']["estado_t"] | null,"estado_nuevo": Database["public"]['Enums']["estado_t"],"id": number,"inmobiliaria_id": string,"propiedad_id": string,"usuario_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"estado_anterior"?: Database["public"]['Enums']["estado_t"] | null,"estado_nuevo": Database["public"]['Enums']["estado_t"],"id"?: never,"inmobiliaria_id": string,"propiedad_id": string,"usuario_id"?: string | null
                  }
                  Update: {
                    "creado_en"?: string,"estado_anterior"?: Database["public"]['Enums']["estado_t"] | null,"estado_nuevo"?: Database["public"]['Enums']["estado_t"],"id"?: never,"inmobiliaria_id"?: string,"propiedad_id"?: string,"usuario_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "eventos_estado_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_estado_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_estado_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "propiedades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_estado_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "v_catalogo"
      referencedColumns: ["id"]
    }
                  ]
                },"inmobiliarias": {
                  Row: {
                    "color_primario": string | null,"creado_en": string,"dias_visible_cerrada": number,"dominio": string | null,"email_contacto": string | null,"es_demo": boolean,"id": string,"logo_path": string | null,"nombre": string,"permite_venta": boolean,"slug": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color_primario"?: string | null,"creado_en"?: string,"dias_visible_cerrada"?: number,"dominio"?: string | null,"email_contacto"?: string | null,"es_demo"?: boolean,"id"?: string,"logo_path"?: string | null,"nombre": string,"permite_venta"?: boolean,"slug": string,"whatsapp": string
                  }
                  Update: {
                    "color_primario"?: string | null,"creado_en"?: string,"dias_visible_cerrada"?: number,"dominio"?: string | null,"email_contacto"?: string | null,"es_demo"?: boolean,"id"?: string,"logo_path"?: string | null,"nombre"?: string,"permite_venta"?: boolean,"slug"?: string,"whatsapp"?: string
                  }
                  Relationships: [
                    
                  ]
                },"limites_frecuencia": {
                  Row: {
                    "accion": string,"clave_hash": string,"conteo": number,"ventana": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"clave_hash": string,"conteo"?: number,"ventana": string
                  }
                  Update: {
                    "accion"?: string,"clave_hash"?: string,"conteo"?: number,"ventana"?: string
                  }
                  Relationships: [
                    
                  ]
                },"medios": {
                  Row: {
                    "alto": number | null,"ambiente_id": string | null,"ancho": number | null,"creado_en": string,"id": string,"inmobiliaria_id": string,"orden": number,"path": string,"path_miniatura": string | null,"propiedad_id": string,"tipo": Database["public"]['Enums']["tipo_medio_t"]
                  }
                  ComputedFields: never
                  Insert: {
                    "alto"?: number | null,"ambiente_id"?: string | null,"ancho"?: number | null,"creado_en"?: string,"id"?: string,"inmobiliaria_id": string,"orden"?: number,"path": string,"path_miniatura"?: string | null,"propiedad_id": string,"tipo"?: Database["public"]['Enums']["tipo_medio_t"]
                  }
                  Update: {
                    "alto"?: number | null,"ambiente_id"?: string | null,"ancho"?: number | null,"creado_en"?: string,"id"?: string,"inmobiliaria_id"?: string,"orden"?: number,"path"?: string,"path_miniatura"?: string | null,"propiedad_id"?: string,"tipo"?: Database["public"]['Enums']["tipo_medio_t"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "medios_ambiente_id_fkey"
      columns: ["ambiente_id"]
isOneToOne: false
      referencedRelation: "ambientes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medios_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medios_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medios_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "propiedades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medios_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: false
      referencedRelation: "v_catalogo"
      referencedColumns: ["id"]
    }
                  ]
                },"miembros": {
                  Row: {
                    "creado_en": string,"inmobiliaria_id": string,"rol": Database["public"]['Enums']["rol_t"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"inmobiliaria_id": string,"rol"?: Database["public"]['Enums']["rol_t"],"user_id": string
                  }
                  Update: {
                    "creado_en"?: string,"inmobiliaria_id"?: string,"rol"?: Database["public"]['Enums']["rol_t"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "miembros_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "miembros_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    }
                  ]
                },"propiedades": {
                  Row: {
                    "acepta_mascotas": Database["public"]['Enums']["tri_t"],"actualizado_en": string,"amoblado": boolean,"banos": number,"bodega": boolean,"codigo": number,"comuna_id": number,"creado_en": string,"descripcion": string | null,"disponible_desde": string | null,"dormitorios": number,"estacionamientos": number,"estado": Database["public"]['Enums']["estado_t"],"estado_desde": string,"gastos_comunes": number | null,"id": string,"inmobiliaria_id": string,"lat_aprox": number,"lng_aprox": number,"m2_construidos": number | null,"m2_terreno": number | null,"meses_garantia": number | null,"moneda": Database["public"]['Enums']["moneda_t"],"operacion": Database["public"]['Enums']["operacion_t"],"patio": boolean,"plano_path": string | null,"portada_medio_id": string | null,"precio": number,"publicada": boolean,"publicada_en": string | null,"renta_minima": number | null,"requiere_aval": boolean | null,"sector_id": number | null,"slug": string,"tipo": Database["public"]['Enums']["tipo_propiedad_t"],"titulo": string,"video_url": string | null,"es_visible": boolean | null
                  }
                  ComputedFields: "es_visible"
                  Insert: {
                    "acepta_mascotas"?: Database["public"]['Enums']["tri_t"],"actualizado_en"?: string,"amoblado"?: boolean,"banos": number,"bodega"?: boolean,"codigo"?: never,"comuna_id": number,"creado_en"?: string,"descripcion"?: string | null,"disponible_desde"?: string | null,"dormitorios": number,"estacionamientos"?: number,"estado"?: Database["public"]['Enums']["estado_t"],"estado_desde"?: string,"gastos_comunes"?: number | null,"id"?: string,"inmobiliaria_id": string,"lat_aprox": number,"lng_aprox": number,"m2_construidos"?: number | null,"m2_terreno"?: number | null,"meses_garantia"?: number | null,"moneda"?: Database["public"]['Enums']["moneda_t"],"operacion"?: Database["public"]['Enums']["operacion_t"],"patio"?: boolean,"plano_path"?: string | null,"portada_medio_id"?: string | null,"precio": number,"publicada"?: boolean,"publicada_en"?: string | null,"renta_minima"?: number | null,"requiere_aval"?: boolean | null,"sector_id"?: number | null,"slug": string,"tipo": Database["public"]['Enums']["tipo_propiedad_t"],"titulo": string,"video_url"?: string | null
                  }
                  Update: {
                    "acepta_mascotas"?: Database["public"]['Enums']["tri_t"],"actualizado_en"?: string,"amoblado"?: boolean,"banos"?: number,"bodega"?: boolean,"codigo"?: never,"comuna_id"?: number,"creado_en"?: string,"descripcion"?: string | null,"disponible_desde"?: string | null,"dormitorios"?: number,"estacionamientos"?: number,"estado"?: Database["public"]['Enums']["estado_t"],"estado_desde"?: string,"gastos_comunes"?: number | null,"id"?: string,"inmobiliaria_id"?: string,"lat_aprox"?: number,"lng_aprox"?: number,"m2_construidos"?: number | null,"m2_terreno"?: number | null,"meses_garantia"?: number | null,"moneda"?: Database["public"]['Enums']["moneda_t"],"operacion"?: Database["public"]['Enums']["operacion_t"],"patio"?: boolean,"plano_path"?: string | null,"portada_medio_id"?: string | null,"precio"?: number,"publicada"?: boolean,"publicada_en"?: string | null,"renta_minima"?: number | null,"requiere_aval"?: boolean | null,"sector_id"?: number | null,"slug"?: string,"tipo"?: Database["public"]['Enums']["tipo_propiedad_t"],"titulo"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "portada_fk"
      columns: ["portada_medio_id"]
isOneToOne: false
      referencedRelation: "medios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_comuna_id_fkey"
      columns: ["comuna_id"]
isOneToOne: false
      referencedRelation: "comunas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sector_de_la_comuna"
      columns: ["sector_id","comuna_id"]
isOneToOne: false
      referencedRelation: "sectores"
      referencedColumns: ["id","comuna_id"]
    }
                  ]
                },"propiedades_privado": {
                  Row: {
                    "desp_angulo": number,"desp_metros": number,"direccion_exacta": string,"inmobiliaria_id": string,"lat": number,"lng": number,"notas_internas": string | null,"propiedad_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "desp_angulo"?: number,"desp_metros"?: number,"direccion_exacta": string,"inmobiliaria_id": string,"lat": number,"lng": number,"notas_internas"?: string | null,"propiedad_id": string
                  }
                  Update: {
                    "desp_angulo"?: number,"desp_metros"?: number,"direccion_exacta"?: string,"inmobiliaria_id"?: string,"lat"?: number,"lng"?: number,"notas_internas"?: string | null,"propiedad_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "propiedades_privado_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_privado_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_privado_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: true
      referencedRelation: "propiedades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_privado_propiedad_id_fkey"
      columns: ["propiedad_id"]
isOneToOne: true
      referencedRelation: "v_catalogo"
      referencedColumns: ["id"]
    }
                  ]
                },"sectores": {
                  Row: {
                    "comuna_id": number,"id": number,"nombre": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comuna_id": number,"id"?: never,"nombre": string
                  }
                  Update: {
                    "comuna_id"?: number,"id"?: never,"nombre"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sectores_comuna_id_fkey"
      columns: ["comuna_id"]
isOneToOne: false
      referencedRelation: "comunas"
      referencedColumns: ["id"]
    }
                  ]
                },"valores_uf": {
                  Row: {
                    "fecha": string,"valor": number
                  }
                  ComputedFields: never
                  Insert: {
                    "fecha": string,"valor": number
                  }
                  Update: {
                    "fecha"?: string,"valor"?: number
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "v_catalogo": {
                  Row: {
                    "acepta_mascotas": Database["public"]['Enums']["tri_t"],"banos": number,"codigo": number,"comuna": string,"comuna_id": number,"dormitorios": number,"estacionamientos": number,"estado": Database["public"]['Enums']["estado_t"],"estado_desde": string,"fecha_uf": string | null,"gastos_comunes": number | null,"id": string,"inmobiliaria_id": string,"moneda": Database["public"]['Enums']["moneda_t"],"operacion": Database["public"]['Enums']["operacion_t"],"orden_estado": number | null,"portada": string | null,"precio": number,"precio_clp": number | null,"precio_uf": number | null,"publicada": boolean,"publicada_en": string | null,"sector": string | null,"sector_id": number | null,"slug": string,"tipo": Database["public"]['Enums']["tipo_propiedad_t"],"titulo": string,"valor_uf": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "propiedades_comuna_id_fkey"
      columns: ["comuna_id"]
isOneToOne: false
      referencedRelation: "comunas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "inmobiliarias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "propiedades_inmobiliaria_id_fkey"
      columns: ["inmobiliaria_id"]
isOneToOne: false
      referencedRelation: "v_inmobiliaria_publica"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sector_de_la_comuna"
      columns: ["sector_id","comuna_id"]
isOneToOne: false
      referencedRelation: "sectores"
      referencedColumns: ["id","comuna_id"]
    }
                  ]
                },"v_inmobiliaria_publica": {
                  Row: {
                    "color_primario": string | null,"dominio": string | null,"es_demo": boolean,"id": string,"logo_path": string | null,"nombre": string,"permite_venta": boolean,"slug": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                           "color_primario"?: string | null,"dominio"?: string | null,"es_demo"?: boolean | null,"id"?: string | null,"logo_path"?: string | null,"nombre"?: string | null,"permite_venta"?: boolean | null,"slug"?: string | null,"whatsapp"?: string | null
                         }
                        Update: {
                           "color_primario"?: string | null,"dominio"?: string | null,"es_demo"?: boolean | null,"id"?: string | null,"logo_path"?: string | null,"nombre"?: string | null,"permite_venta"?: boolean | null,"slug"?: string | null,"whatsapp"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "aviso_consulta":
{ Args: { "p_consulta": string }; Returns: {
              "codigo": number,"email": string,"email_contacto": string,"inmobiliaria": string,"mensaje": string,"nombre": string,"telefono": string,"titulo": string
            }[]
                           },
"consumir_limite":
{ Args: { "p_accion": string,"p_clave": string,"p_maximo": number }; Returns: undefined
                           },
"es_miembro":
{ Args: { "inm": string }; Returns: boolean
                           },
"es_visible":
{ Args: { "p": Omit<Database["public"]['Tables']["propiedades"]['Row'], Database["public"]['Tables']["propiedades"]['ComputedFields']> }; Returns: boolean
                           },
"faltantes_para_publicar":
{ Args: { "p_id": string }; Returns: (string)[]
                           },
"guardar_propiedad":
{ Args: { "datos": Json,"privado": Json }; Returns: {
              "codigo": number,"id": string
            }[]
                           },
"historial_estado":
{ Args: { "p_id": string }; Returns: {
              "correo": string,"creado_en": string,"estado_anterior": Database["public"]['Enums']["estado_t"],"estado_nuevo": Database["public"]['Enums']["estado_t"],"id": number
            }[]
                           },
"perfil_propiedad":
{ Args: { "p_codigo": number,"p_inmobiliaria": string }; Returns: {
              "comuna_id": number,"operacion": Database["public"]['Enums']["operacion_t"],"tipo": Database["public"]['Enums']["tipo_propiedad_t"]
            }[]
                           },
"propiedad_visible":
{ Args: { "p_codigo": number }; Returns: {
              "acepta_mascotas": Database["public"]['Enums']["tri_t"],
"actualizado_en": string,
"amoblado": boolean,
"banos": number,
"bodega": boolean,
"codigo": number,
"comuna_id": number,
"creado_en": string,
"descripcion": string | null,
"disponible_desde": string | null,
"dormitorios": number,
"estacionamientos": number,
"estado": Database["public"]['Enums']["estado_t"],
"estado_desde": string,
"gastos_comunes": number | null,
"id": string,
"inmobiliaria_id": string,
"lat_aprox": number,
"lng_aprox": number,
"m2_construidos": number | null,
"m2_terreno": number | null,
"meses_garantia": number | null,
"moneda": Database["public"]['Enums']["moneda_t"],
"operacion": Database["public"]['Enums']["operacion_t"],
"patio": boolean,
"plano_path": string | null,
"portada_medio_id": string | null,
"precio": number,
"publicada": boolean,
"publicada_en": string | null,
"renta_minima": number | null,
"requiere_aval": boolean | null,
"sector_id": number | null,
"slug": string,
"tipo": Database["public"]['Enums']["tipo_propiedad_t"],
"titulo": string,
"video_url": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "propiedades"
        isOneToOne: true
        isSetofReturn: false
      } },
"puede_publicarse":
{ Args: { "p_id": string }; Returns: boolean
                           },
"punto_aproximado":
{ Args: { "angulo": number,"lat": number,"lng": number,"metros": number }; Returns: Record<string, unknown>
                           },
"purgar_consultas_vencidas":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"registrar_consulta":
{ Args: { "consentimiento": boolean,"email": string,"ip_hash": string,"mensaje": string,"nombre": string,"propiedad_codigo": number,"telefono": string }; Returns: string
                           },
"registrar_contacto":
{ Args: { "canal": string,"ip_hash": string,"propiedad_codigo": number }; Returns: undefined
                           },
"uf_vigente":
{ Args: Record<PropertyKey, never>; Returns: {
              "fecha": string,"valor": number
            }[]
                           }
          }
          Enums: {
            "estado_t": "proximamente"|"disponible"|"reservada"|"arrendada"|"vendida","moneda_t": "CLP"|"UF","operacion_t": "arriendo"|"venta","rol_t": "admin","tipo_ambiente_t": "acceso"|"living"|"comedor"|"cocina"|"dormitorio"|"bano"|"patio"|"terraza"|"logia"|"estacionamiento"|"otro","tipo_medio_t": "foto"|"panoramica"|"plano","tipo_propiedad_t": "casa"|"departamento","tri_t": "si"|"no"|"consultar"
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
            "estado_t": ["proximamente", "disponible", "reservada", "arrendada", "vendida"],"moneda_t": ["CLP", "UF"],"operacion_t": ["arriendo", "venta"],"rol_t": ["admin"],"tipo_ambiente_t": ["acceso", "living", "comedor", "cocina", "dormitorio", "bano", "patio", "terraza", "logia", "estacionamiento", "otro"],"tipo_medio_t": ["foto", "panoramica", "plano"],"tipo_propiedad_t": ["casa", "departamento"],"tri_t": ["si", "no", "consultar"]
          }
        }
} as const
