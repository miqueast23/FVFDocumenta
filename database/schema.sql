-- Crear base de datos
CREATE DATABASE db_sistema_gestion_jugadores;

-- Usar la base de datos
\c db_sistema_gestion_jugadores;

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de roles
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar roles por defecto
INSERT INTO roles (name, description, permissions) VALUES
('admin', 'Administrador con acceso completo', '{"all": true}'),
('especialista', 'Puede cargar y editar documentos', '{"create": true, "read": true, "update": true, "assign_roles": true}'),
('visualizador', 'Solo puede ver información', '{"read": true}');

-- Tabla de usuarios
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role_id INTEGER REFERENCES roles(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de equipos/selecciones
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50), -- sub-17, sub-19, sub-22, etc.
    gender VARCHAR(10) CHECK (gender IN ('masculino', 'femenino', 'mixto')),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de tipos de documentos
CREATE TABLE document_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_required BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar tipos de documentos por defecto
INSERT INTO document_types (name, description, is_required) VALUES
('Partida de Nacimiento', 'Documento de nacimiento oficial', true),
('Cédula de Identidad', 'Documento de identificación nacional', true),
('Pasaporte', 'Documento de viaje internacional', true),
('Visa', 'Permiso de entrada a países', false),
('RIF', 'Registro de Información Fiscal', false),
('Licencia de Conducir', 'Permiso para conducir vehículos', false),
('Contrato de Exclusividad', 'Contrato anual del jugador', true),
('Certificado Médico', 'Certificado de aptitud física', true);

-- Tabla de jugadores
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ci VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    passport_number VARCHAR(50),
    birth_date DATE NOT NULL,
    photo_url TEXT,
    team_id UUID REFERENCES teams(id),
    position VARCHAR(50),
    jersey_number INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de documentos de jugadores
CREATE TABLE player_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    document_type_id INTEGER REFERENCES document_types(id),
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    expiration_date DATE,
    notes TEXT,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de convocatorias
CREATE TABLE convocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date TIMESTAMP NOT NULL,
    location VARCHAR(255),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de jugadores convocados
CREATE TABLE convocation_players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    convocation_id UUID REFERENCES convocations(id) ON DELETE CASCADE,
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'declined')),
    notified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de notificaciones
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(50) NOT NULL, -- 'document_expiring', 'convocation', 'system'
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    recipient_id UUID REFERENCES users(id),
    player_id UUID REFERENCES players(id),
    document_id UUID REFERENCES player_documents(id),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar rendimiento
CREATE INDEX idx_players_team ON players(team_id);
CREATE INDEX idx_player_documents_player ON player_documents(player_id);
CREATE INDEX idx_player_documents_expiration ON player_documents(expiration_date);
CREATE INDEX idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX idx_notifications_unread ON notifications(is_read) WHERE is_read = false;

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON players FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_player_documents_updated_at BEFORE UPDATE ON player_documents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Vista para documentos próximos a vencer
CREATE VIEW expiring_documents AS
SELECT 
    pd.*,
    p.first_name,
    p.last_name,
    p.email,
    dt.name as document_type_name,
    t.name as team_name,
    (pd.expiration_date - CURRENT_DATE) as days_until_expiration
FROM player_documents pd
JOIN players p ON pd.player_id = p.id
JOIN document_types dt ON pd.document_type_id = dt.id
LEFT JOIN teams t ON p.team_id = t.id
WHERE pd.expiration_date IS NOT NULL 
AND pd.expiration_date <= CURRENT_DATE + INTERVAL '30 days'
AND pd.expiration_date >= CURRENT_DATE
ORDER BY pd.expiration_date ASC;

INSERT INTO users (email, password_hash, first_name, last_name, role_id) VALUES ('admin@correo.com', '$2a$12$aT0spbD/hySkXEwfHlu/Ge1j.11cCLm2bGmRPCG.OKonR1wGjzvZa', 'Admin', '', 1);

ALTER TABLE teams ADD COLUMN updated_at TIMESTAMP DEFAULT NOW();

ALTER TABLE convocations ADD COLUMN updated_at TIMESTAMP DEFAULT NOW();

ALTER TABLE convocation_players ADD COLUMN reason VARCHAR(250);

ALTER TABLE convocation_players ADD COLUMN responded_at TIMESTAMP;

ALTER TABLE convocations ADD COLUMN attachment_path VARCHAR(250);

-- Tabla para representantes de jugadores
CREATE TABLE IF NOT EXISTS player_representatives (
  id SERIAL PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  ci VARCHAR(20) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para búsqueda rápida
CREATE INDEX IF NOT EXISTS idx_player_representatives_player_id ON player_representatives(player_id);
CREATE INDEX IF NOT EXISTS idx_player_representatives_ci ON player_representatives(ci);

-- Tabla para documentos de representantes
CREATE TABLE IF NOT EXISTS player_representative_documents (
  id SERIAL PRIMARY KEY,
  representative_id INTEGER NOT NULL REFERENCES player_representatives(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índice para búsqueda rápida
CREATE INDEX IF NOT EXISTS idx_player_representative_documents_representative_id ON player_representative_documents(representative_id);

-- Comentarios para documentación
COMMENT ON TABLE player_representatives IS 'Almacena información de los representantes legales de los jugadores';
COMMENT ON TABLE player_representative_documents IS 'Almacena documentos de identidad de los representantes';

-- Crear tabla de categorías
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  min_age INTEGER,
  max_age INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar categorías por defecto
INSERT INTO categories (name, code, description, min_age, max_age) VALUES
('Sub-15', 'sub-15', 'Categoría para jugadores menores de 15 años', 0, 14),
('Sub-17', 'sub-17', 'Categoría para jugadores menores de 17 años', 15, 16),
('Sub-19', 'sub-19', 'Categoría para jugadores menores de 19 años', 17, 18),
('Sub-22', 'sub-22', 'Categoría para jugadores menores de 22 años', 19, 21),
('Absoluta', 'absoluta', 'Categoría sin límite de edad', 18, NULL),
('Veteranos', 'veteranos', 'Categoría para jugadores veteranos', 35, NULL)
ON CONFLICT (code) DO NOTHING;

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_categories_code ON categories(code);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active);

-- Actualizar tabla teams para usar foreign key a categories
ALTER TABLE teams ADD COLUMN IF NOT EXISTS category_id INTEGER;
ALTER TABLE teams ADD CONSTRAINT fk_teams_category 
  FOREIGN KEY (category_id) REFERENCES categories(id);

ALTER TABLE convocations DROP COLUMN event_date;

ALTER TABLE convocations
  ADD COLUMN convocation_type VARCHAR(50) CHECK (convocation_type IN ('Nacional', 'Internacional')),
  ADD COLUMN gender VARCHAR(10) CHECK (gender IN ('Masculino', 'Femenino')),
  ADD COLUMN category_id INTEGER REFERENCES categories(id),
  ADD COLUMN city VARCHAR(100),
  ADD COLUMN country VARCHAR(100),
  ADD COLUMN start_date TIMESTAMP,
  ADD COLUMN end_date TIMESTAMP,
  ADD COLUMN convocation_time TIME;

CREATE INDEX IF NOT EXISTS idx_convocations_category ON convocations(category_id);

-- nuevos campos para los cambios en pdf de convocatorias
ALTER TABLE convocations
  ADD COLUMN event_month VARCHAR(20),
  ADD COLUMN preparation_for TEXT,
  ADD COLUMN is_fifa_date BOOLEAN DEFAULT false,
  ADD COLUMN training_location VARCHAR(255),
  ADD COLUMN training_city VARCHAR(100),
  ADD COLUMN training_country VARCHAR(100),
  ADD COLUMN training_date DATE,
  ADD COLUMN competition_start_date DATE,
  ADD COLUMN competition_end_date DATE;