-- Owner: Person A
-- Shows what the real database would look like, not used in the prototype

CREATE TABLE Organization (
    organizationId      INTEGER PRIMARY KEY,
    organizationName    VARCHAR(100) NOT NULL,
    organizationType    VARCHAR(50),
    lostReportExpiryDays INTEGER NOT NULL DEFAULT 30
);

CREATE TABLE MatchingRule (
    ruleId                   INTEGER PRIMARY KEY,
    organizationId           INTEGER NOT NULL UNIQUE,
    minSupportingMatches     INTEGER NOT NULL DEFAULT 2,
    dateToleranceHours       INTEGER NOT NULL DEFAULT 24,
    locationTolerance        VARCHAR(50),
    missingAttributeHandling VARCHAR(50),
    FOREIGN KEY (organizationId) REFERENCES Organization(organizationId)
);

CREATE TABLE Location (
    locationId     INTEGER PRIMARY KEY,
    organizationId INTEGER NOT NULL,
    locationName   VARCHAR(100) NOT NULL,
    description    VARCHAR(255),
    FOREIGN KEY (organizationId) REFERENCES Organization(organizationId)
);

CREATE TABLE ItemCategory (
    categoryId           INTEGER PRIMARY KEY,
    categoryName         VARCHAR(50) NOT NULL,
    applicableAttributes VARCHAR(255)
);

CREATE TABLE UnclaimedItemPolicy (
    policyId            INTEGER PRIMARY KEY,
    organizationId      INTEGER NOT NULL,
    retentionPeriodDays INTEGER NOT NULL,
    permittedAction     VARCHAR(50) NOT NULL,
    FOREIGN KEY (organizationId) REFERENCES Organization(organizationId)
);

CREATE TABLE Account (
    accountId      INTEGER PRIMARY KEY,
    organizationId INTEGER NOT NULL,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(100) NOT NULL UNIQUE,
    phoneNumber    VARCHAR(20),
    passwordHash   VARCHAR(255) NOT NULL,
    accountStatus  VARCHAR(20) NOT NULL,
    role           VARCHAR(20) NOT NULL,
    emailVerified  BOOLEAN DEFAULT FALSE,
    managedBy      INTEGER,
    FOREIGN KEY (organizationId) REFERENCES Organization(organizationId),
    FOREIGN KEY (managedBy) REFERENCES Account(accountId)
);

CREATE TABLE ItemReport (
    reportNumber   VARCHAR(20) PRIMARY KEY,
    type           VARCHAR(10) NOT NULL,
    submittedBy    INTEGER NOT NULL,
    categoryId     INTEGER NOT NULL,
    locationId     INTEGER NOT NULL,
    description    VARCHAR(255) NOT NULL,
    colour         VARCHAR(30),
    brand          VARCHAR(50),
    approxDateTime DATETIME,
    photo          VARCHAR(255),
    status         VARCHAR(20) NOT NULL,
    expiryDate     DATE,
    FOREIGN KEY (submittedBy) REFERENCES Account(accountId),
    FOREIGN KEY (categoryId) REFERENCES ItemCategory(categoryId),
    FOREIGN KEY (locationId) REFERENCES Location(locationId)
);

-- Private details only staff can see
CREATE TABLE ItemReceipt (
    receiptId           INTEGER PRIMARY KEY,
    foundReportNumber   VARCHAR(20) NOT NULL UNIQUE,
    recordedBy          INTEGER NOT NULL,
    receivedDateTime    DATETIME NOT NULL,
    serialNumber        VARCHAR(100),
    uniqueMarkings      VARCHAR(255),
    FOREIGN KEY (foundReportNumber) REFERENCES ItemReport(reportNumber),
    FOREIGN KEY (recordedBy) REFERENCES Account(accountId)
);

CREATE TABLE PotentialMatch (
    matchId           VARCHAR(20) PRIMARY KEY,
    lostReportNumber  VARCHAR(20) NOT NULL,
    foundReportNumber VARCHAR(20) NOT NULL,
    matchedAttributes VARCHAR(255),
    unknownAttributes VARCHAR(255),
    status            VARCHAR(20) NOT NULL,
    dateCreated       DATETIME NOT NULL,
    -- Used to stop the same two reports from being matched twice
    UNIQUE (lostReportNumber, foundReportNumber),
    FOREIGN KEY (lostReportNumber) REFERENCES ItemReport(reportNumber),
    FOREIGN KEY (foundReportNumber) REFERENCES ItemReport(reportNumber)
);

CREATE TABLE Notification (
    notificationId VARCHAR(20) PRIMARY KEY,
    userId         INTEGER NOT NULL,
    matchId        VARCHAR(20),
    message        VARCHAR(255) NOT NULL,
    dateSent       DATETIME NOT NULL,
    isRead         BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (userId) REFERENCES Account(accountId),
    FOREIGN KEY (matchId) REFERENCES PotentialMatch(matchId)
);

CREATE TABLE OwnershipClaim (
    claimId                   INTEGER PRIMARY KEY,
    claimantId                INTEGER NOT NULL,
    foundReportNumber         VARCHAR(20) NOT NULL,
    reviewedBy                INTEGER,
    privateIdentifyingDetails VARCHAR(255) NOT NULL,
    proofAttachment           VARCHAR(255),
    status                    VARCHAR(20) NOT NULL,
    FOREIGN KEY (claimantId) REFERENCES Account(accountId),
    FOREIGN KEY (foundReportNumber) REFERENCES ItemReport(reportNumber),
    FOREIGN KEY (reviewedBy) REFERENCES Account(accountId)
);

CREATE TABLE ItemReturn (
    returnId           INTEGER PRIMARY KEY,
    claimId            INTEGER NOT NULL UNIQUE,
    releasedBy         INTEGER NOT NULL,
    releaseDateTime    DATETIME NOT NULL,
    recipientConfirmed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (claimId) REFERENCES OwnershipClaim(claimId),
    FOREIGN KEY (releasedBy) REFERENCES Account(accountId)
);

CREATE TABLE ItemDisposition (
    dispositionId     INTEGER PRIMARY KEY,
    foundReportNumber VARCHAR(20) NOT NULL UNIQUE,
    policyId          INTEGER NOT NULL,
    carriedOutBy      INTEGER NOT NULL,
    dispositionDate   DATE NOT NULL,
    dispositionType   VARCHAR(50) NOT NULL,
    FOREIGN KEY (foundReportNumber) REFERENCES ItemReport(reportNumber),
    FOREIGN KEY (policyId) REFERENCES UnclaimedItemPolicy(policyId),
    FOREIGN KEY (carriedOutBy) REFERENCES Account(accountId)
);
