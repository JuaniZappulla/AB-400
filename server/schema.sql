-- Se ejecuta solo al arrancar. Crea únicamente tablas con prefijo ab400_ y no toca las demás.
IF OBJECT_ID('dbo.ab400_users', 'U') IS NULL
CREATE TABLE dbo.ab400_users (
  id INT IDENTITY(1,1) PRIMARY KEY,
  username NVARCHAR(60) NOT NULL UNIQUE,
  name NVARCHAR(120) NOT NULL,
  password_hash VARCHAR(300) NOT NULL,
  is_admin BIT NOT NULL DEFAULT 0,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO
IF OBJECT_ID('dbo.ab400_sessions', 'U') IS NULL
CREATE TABLE dbo.ab400_sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id INT NOT NULL REFERENCES dbo.ab400_users(id) ON DELETE CASCADE,
  expires_at DATETIME2 NOT NULL
);
GO
IF OBJECT_ID('dbo.ab400_progress', 'U') IS NULL
CREATE TABLE dbo.ab400_progress (
  user_id INT PRIMARY KEY REFERENCES dbo.ab400_users(id) ON DELETE CASCADE,
  state NVARCHAR(MAX) NOT NULL,
  updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO
IF OBJECT_ID('dbo.ab400_attempts', 'U') IS NULL
CREATE TABLE dbo.ab400_attempts (
  id INT IDENTITY(1,1) PRIMARY KEY,
  user_id INT NOT NULL REFERENCES dbo.ab400_users(id) ON DELETE CASCADE,
  client_id VARCHAR(60) NOT NULL,
  kind NVARCHAR(100) NOT NULL,
  points INT NOT NULL,
  max_points INT NOT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT ab400_attempts_once UNIQUE (user_id, client_id)
);
GO
IF OBJECT_ID('dbo.ab400_answers', 'U') IS NULL
CREATE TABLE dbo.ab400_answers (
  attempt_id INT NOT NULL REFERENCES dbo.ab400_attempts(id) ON DELETE CASCADE,
  question_id VARCHAR(10) NOT NULL,
  domain TINYINT NOT NULL,
  points INT NOT NULL,
  max_points INT NOT NULL,
  PRIMARY KEY (attempt_id, question_id)
);
