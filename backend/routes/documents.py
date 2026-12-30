import json
from datetime import date
from flask import Blueprint, g, request
from backend.utils.db import get_db
from backend.utils.helpers import read_json_input, send_json
from backend.utils.security import require_auth

documents_bp = Blueprint('documents', __name__, url_prefix='/api/documents')
_ALLOWED_REPORT_TYPES = {'INVENTORY_REPORT', 'BUSINESS_REPORT'}


@documents_bp.route('', methods=['POST'])
@documents_bp.route('/', methods=['POST'])
@require_auth()
def handle_documents():
    conn = get_db()
    user = g.current_user
    role = user['role_id']
    action = request.args.get('action', '')
    body = read_json_input()

    if action == 'save':
        doc = body.get('document')
        if not isinstance(doc, dict) or not doc.get('id') or not doc.get('docNumber') or not doc.get('type'):
            return send_json({'errorCode': 'INVALID_DOC', 'error': 'Invalid document payload.'}, 400)

        doc_id = str(doc['id'])
        doc_type = str(doc['type'])
        if role != 'admin' and doc_type not in _ALLOWED_REPORT_TYPES:
            return send_json({'errorCode': 'FORBIDDEN', 'error': 'You do not have permission to save this document type.'}, 403)

        # Prevent overwriting another user's document or forging allowedParties.
        with conn.cursor() as cur:
            cur.execute('SELECT id, allowed_parties_json, scope_role FROM documents WHERE id = %s LIMIT 1', (doc_id,))
            existing = cur.fetchone()

        if role != 'admin':
            own_prefix = f"DOC-INV-{user['id']}" if doc_type == 'INVENTORY_REPORT' else f"DOC-BIZ-{user['id']}-"
            if not (doc_id == own_prefix or doc_id.startswith(own_prefix)):
                return send_json({'errorCode': 'FORBIDDEN', 'error': 'You can only save your own generated reports.'}, 403)
            if existing and existing['scope_role'] == 'admin':
                return send_json({'errorCode': 'FORBIDDEN', 'error': 'You cannot modify an administrator document.'}, 403)
            allowed_parties = [user['org_id']]
            scope_role = role
        else:
            allowed_parties = doc.get('allowedParties') if isinstance(doc.get('allowedParties'), list) else [user['org_id']]
            scope_role = str(doc.get('scopeRole') or role)

        safe_doc = dict(doc)
        safe_doc['allowedParties'] = allowed_parties
        safe_doc['scopeRole'] = scope_role

        with conn.cursor() as cur:
            cur.execute(
                "REPLACE INTO documents (id, doc_number, doc_type, title, tx_type, tx_id, issue_date, status, "
                "allowed_parties_json, scope_role, payload_json) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
                (
                    doc_id,
                    str(doc['docNumber']),
                    doc_type,
                    str(doc.get('title') or ''),
                    str(doc.get('txType') or ''),
                    str(doc.get('txId') or ''),
                    str(doc.get('issueDate') or date.today().isoformat()),
                    str(doc.get('status') or 'Generated'),
                    json.dumps(allowed_parties),
                    scope_role,
                    json.dumps(safe_doc, ensure_ascii=False),
                ),
            )
        conn.commit()
        return send_json({'ok': True})

    return send_json({'errorCode': 'BAD_REQUEST', 'error': 'Unsupported documents action.'}, 400)
