const db = require("../config/db");

const escapeSql = (str) => (
    str !== undefined && str !== null && String(str).trim() !== ''
        ? `'${String(str).replace(/'/g, "''")}'`
        : 'NULL'
);

const toSqlNumber = (val) => (
    val !== undefined && val !== null && String(val).trim() !== '' && !isNaN(Number(val))
        ? Number(val)
        : 'NULL'
);

const toSqlDate = (val) => {
    if (!val || String(val).trim() === '') {
        return 'NULL';
    }
    const raw = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        return `#${raw}#`;
    }
    const d = new Date(raw);
    if (isNaN(d.getTime())) {
        return 'NULL';
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `#${year}-${month}-${day}#`;
};

async function getAllProductProgressByProjectID(pr_ID) {
    try {
        const sql = `
            SELECT Products_Progress.*, Products.prod_title
            FROM Products_Progress
            INNER JOIN Products ON Products_Progress.prod_id = Products.prod_id
            WHERE Products.pr_id = ${Number(pr_ID)}
            ORDER BY Products_Progress.progress_id
        `;
        return await db.query(sql);
    } catch (error) {
        console.error("Error in getAllProductProgressByProjectID:", error.message);
        throw error;
    }
}

async function addProductProgress(data) {
    try {
        const {
            prod_id,
            progress_percent,
            progress_date,
            evidence,
            ben_no,
            out_id,
            ben_type_id,
            gov_id,
            Target,
            Personnel,
            Description
        } = data;

        const sql = `
            INSERT INTO Products_Progress (
                prod_id, progress_percent, progress_date, evidence, ben_no,
                out_id, ben_type_id, gov_id, [Target], [Personnel], [Description]
            ) VALUES (
                ${toSqlNumber(prod_id)},
                ${toSqlNumber(progress_percent)},
                ${toSqlDate(progress_date)},
                ${escapeSql(evidence)},
                ${toSqlNumber(ben_no)},
                ${toSqlNumber(out_id)},
                ${toSqlNumber(ben_type_id)},
                ${toSqlNumber(gov_id)},
                ${toSqlNumber(Target)},
                ${escapeSql(Personnel)},
                ${escapeSql(Description)}
            )
        `;

        if (typeof db.execute === 'function') {
            await db.execute(sql);
        } else {
            await db.query(sql);
        }
        return { success: true };
    } catch (error) {
        console.error("Error in addProductProgress:", error.message);
        throw error;
    }
}

async function updateProductProgress(data) {
    try {
        const {
            progress_id,
            prod_id,
            progress_percent,
            progress_date,
            evidence,
            ben_no,
            out_id,
            ben_type_id,
            gov_id,
            Target,
            Personnel,
            Description
        } = data;

        if (!progress_id) {
            throw new Error("Missing progress_id required for update operation.");
        }

        const sql = `
            UPDATE Products_Progress SET
                prod_id = ${toSqlNumber(prod_id)},
                progress_percent = ${toSqlNumber(progress_percent)},
                progress_date = ${toSqlDate(progress_date)},
                evidence = ${escapeSql(evidence)},
                ben_no = ${toSqlNumber(ben_no)},
                out_id = ${toSqlNumber(out_id)},
                ben_type_id = ${toSqlNumber(ben_type_id)},
                gov_id = ${toSqlNumber(gov_id)},
                [Target] = ${toSqlNumber(Target)},
                [Personnel] = ${escapeSql(Personnel)},
                [Description] = ${escapeSql(Description)}
            WHERE progress_id = ${Number(progress_id)}
        `;

        if (typeof db.execute === 'function') {
            await db.execute(sql);
        } else {
            await db.query(sql);
        }
        return { success: true };
    } catch (error) {
        console.error("Error in updateProductProgress:", error.message);
        throw error;
    }
}

async function deleteProductProgress(progress_id) {
    try {
        if (!progress_id) {
            console.error("deleteProductProgress error: progress_id is missing");
            return { success: false };
        }

        const sql = `DELETE FROM Products_Progress WHERE progress_id = ${Number(progress_id)}`;

        if (typeof db.execute === 'function') {
            await db.execute(sql);
        } else {
            await db.query(sql);
        }
        return { success: true };
    } catch (error) {
        console.error("Error in deleteProductProgress:", error.message);
        throw error;
    }
}

module.exports = {
    getAllProductProgressByProjectID,
    addProductProgress,
    updateProductProgress,
    deleteProductProgress
};