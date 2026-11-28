-- CREATE DATABASE IF NOT EXISTS legal_document_db
--   CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE legal_document_db;

-- CREATE TABLE IF NOT EXISTS companies (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   company_name VARCHAR(255) NOT NULL,
--   cin VARCHAR(30) NOT NULL UNIQUE,
--   registered_office TEXT NOT NULL,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- ) ENGINE=InnoDB;

-- CREATE TABLE IF NOT EXISTS directors (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   company_id INT NOT NULL,
--   director_name VARCHAR(255) NOT NULL,
--   din VARCHAR(20) NOT NULL,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   UNIQUE KEY uq_company_director (company_id, din),
--   CONSTRAINT fk_director_company FOREIGN KEY (company_id)
--     REFERENCES companies(id) ON DELETE CASCADE
-- ) ENGINE=InnoDB;

-- CREATE TABLE IF NOT EXISTS generated_documents (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   company_id INT NOT NULL,
--   document_type ENUM('declaration', 'egm') NOT NULL,
--   meeting_date DATE NULL,
--   created_by_director_din VARCHAR(20) NOT NULL,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   CONSTRAINT fk_document_company FOREIGN KEY (company_id)
--     REFERENCES companies(id) ON DELETE CASCADE
-- ) ENGINE=InnoDB;

CREATE DATABASE IF NOT EXISTS legal_document_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE legal_document_db;

-- 1. Companies Table
CREATE TABLE IF NOT EXISTS companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    cin VARCHAR(30) NOT NULL UNIQUE,
    registered_office TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Directors Table
CREATE TABLE IF NOT EXISTS directors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    director_name VARCHAR(255) NOT NULL,
    din VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_company_director (company_id, din),

    CONSTRAINT fk_director_company
        FOREIGN KEY (company_id)
        REFERENCES companies(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Generated Documents Table
CREATE TABLE IF NOT EXISTS generated_documents (
    id INT AUTO_INCREMENT PRIMARY KEY,

    company_id INT NOT NULL,

    document_type ENUM('declaration', 'egm') NOT NULL,

    -- Declaration date or EGM meeting date
    document_date DATE NOT NULL,

    -- Used for EGM meeting details
    meeting_date DATE NULL,

    created_by_director_din VARCHAR(20) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Prevent duplicate document for same company,
    -- document type and date
    UNIQUE KEY uq_company_document_date (
        company_id,
        document_type,
        document_date
    ),

    CONSTRAINT fk_document_company
        FOREIGN KEY (company_id)
        REFERENCES companies(id)
        ON DELETE CASCADE

) ENGINE=InnoDB;
