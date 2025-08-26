-- Users & Organizations
CREATE TABLE orgs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE memberships (
  org_id uuid REFERENCES orgs(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  role text CHECK (role IN ('owner','admin','member')),
  PRIMARY KEY (org_id, user_id)
);

-- Connectors & Connections
CREATE TABLE connectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  manifest jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid REFERENCES orgs(id) ON DELETE CASCADE,
  connector_key text REFERENCES connectors(key),
  auth_type text,
  account_label text,
  secrets_ref text, -- pointer to vault/enc row
  created_at timestamptz DEFAULT now()
);

-- Workflows & Graph
CREATE TABLE workflows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid REFERENCES orgs(id) ON DELETE CASCADE,
  name text,
  status text CHECK (status IN ('draft','active','paused')),
  version int DEFAULT 1,
  definition jsonb, -- nodes/edges JSON
  schedule_cron text,
  timezone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid REFERENCES workflows(id) ON DELETE CASCADE,
  started_at timestamptz,
  finished_at timestamptz,
  status text CHECK (status IN ('queued','running','success','error','canceled')),
  metrics jsonb,
  error jsonb
);

CREATE TABLE jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid REFERENCES runs(id) ON DELETE CASCADE,
  node_id text,
  started_at timestamptz,
  finished_at timestamptz,
  status text,
  input jsonb,
  output jsonb,
  error jsonb
);

-- Add some comments for clarity
COMMENT ON COLUMN connections.secrets_ref IS 'A reference to a secret stored in an external vault like HashiCorp Vault or AWS Secrets Manager.';
COMMENT ON COLUMN workflows.definition IS 'The JSON object defining the nodes and edges of the workflow graph.';
COMMENT ON TABLE runs IS 'Represents a single execution instance of a workflow.';
COMMENT ON TABLE jobs IS 'Represents a single step (node) execution within a run.';
