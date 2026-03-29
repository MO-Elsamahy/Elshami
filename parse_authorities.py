import re

def parse_authorities(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    authorities_dict = {} # Use dict to deduplicate by name
    current_gov = None
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        # Check for Governorate Header
        if "محافظة" in line:
            if any(char.isdigit() or "️⃣" in line for char in line[:3]) or line.strip().startswith("محافظة"):
                name = line.replace("محافظة", "").strip()
                name = re.sub(r'[^\w\s]', '', name).strip()
                name = re.sub(r'^\d+', '', name).strip()
                if name:
                    current_gov = name
                continue

        # Check for Ministries (Global)
        if "وزارة" in line or "رئاسة مجلس الوزراء" in line:
            name = line.split('\t')[-1].strip()
            name = re.sub(r'^\d+', '', name).strip()
            
            # Skip generic "الوزارة" or empty strings
            if name == "الوزارة" or not name:
                continue
                
            authorities_dict[name] = {
                "name": name,
                "category": "وزارة",
                "governorate": None
            }
            continue

        # Check for General Authorities (Global - only if no gov is set yet)
        if current_gov is None and ("هيئة" in line or "جهاز" in line or "مؤسسة" in line):
            parts = line.split('\t')
            name = parts[1] if len(parts) > 1 else parts[0]
            name = re.sub(r'^\d+', '', name).strip()
            
            if name == "الهيئة" or not name:
                continue
                
            authorities_dict[name] = {
                "name": name,
                "category": "هيئة",
                "governorate": None
            }
            continue

        # If we have a governorate, everything under it is 'أخرى' and attached to it
        if current_gov:
            if any(keyword in line for keyword in ["إدارة", "مديرية", "مكتب", "مصلحة", "فرع", "مأمورية"]):
                name = line.strip()
                name = re.sub(r'^\d+', '', name).strip()
                
                # Append governorate name for regional entities if they are common names
                # logic: if it's already in the dict and has a different gov, it's a conflict
                # But regional departments often have the gov in the name anyway (e.g., "مديرية الزراعة بالجيزة")
                # If not, let's keep it unique per gov
                full_name = name
                if current_gov not in name:
                     # Some might not have gov name, but we want to avoid duplicates if possible
                     pass
                
                authorities_dict[full_name] = {
                    "name": full_name,
                    "category": "أخرى",
                    "governorate": current_gov
                }

    return list(authorities_dict.values())

def generate_sql(authorities):
    sql = ["-- Migration: Regional Authorities Expansion (Deduplicated)", 
           "ALTER TABLE public.authorities ADD COLUMN IF NOT EXISTS governorate TEXT;", 
           "DELETE FROM public.authorities;"]
    
    values = []
    for auth in authorities:
        name = auth['name'].replace("'", "''")
        cat = auth['category'].replace("'", "''")
        gov_val = auth['governorate'].replace("'", "''") if auth['governorate'] else None
        gov = f"'{gov_val}'" if gov_val else "NULL"
        values.append(f"('{name}', '{cat}', {gov})")
    
    for i in range(0, len(values), 100):
        chunk = values[i:i+100]
        sql.append(f"INSERT INTO public.authorities (name, category, governorate) VALUES\n" + ",\n".join(chunk) + ";")
    
    return "\n".join(sql)

try:
    auth_list = parse_authorities(r'd:\Projects\citizen-requests\New Text Document (3).txt')
    sql_content = generate_sql(auth_list)

    with open(r'd:\Projects\citizen-requests\migration_regional_authorities.sql', 'w', encoding='utf-8') as f:
        f.write(sql_content)

    print(f"Generated Deduplicated SQL with {len(auth_list)} entries.")
except Exception as e:
    print(f"Error: {e}")
