CREATE TABLE IF NOT EXISTS jobs (
    id           UUID PRIMARY KEY,
    title        VARCHAR(200)  NOT NULL,
    company      VARCHAR(200)  NOT NULL,
    location     VARCHAR(200)  NOT NULL,
    description  TEXT          NOT NULL,
    salary_min   INTEGER,
    salary_max   INTEGER,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS jobs_created_at_idx ON jobs (created_at DESC);
