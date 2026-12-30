let
    Source = Clean_Responses,
    TermMap = [#"1"="Fall 2025", #"2"="Spring 2026", #"3"="Summer 2026", #"6"="Fall 2026", #"7"="Spring 2027"],
    ProgramMap = [#"1"="B.S. Information Systems", #"2"="B.A. Economics", #"3"="M.S. Information Systems", #"4"="Other"],
    SatisfactionMap = [#"1"="Very Dissatisfied", #"2"="Moderately satisfied", #"3"="Satisfied", #"4"="Very Satisfied"],
    BelongingMap = [#"1"="Not at all", #"2"="Slightly", #"3"="Moderately", #"4"="Very much", #"5"="Extremely"],
    Lookup = (mapping as record, code as any) as nullable text => if code = null then null else Record.FieldOrDefault(mapping, Text.From(code), null),
    #"Renamed Columns" = Table.RenameColumns(Source,{{"ResponseId","Response ID"},{"RecordedDate","Recorded Date"},{"Events_Attended","Events Attended"},{"Academic_Satisfaction","academic_satisfaction_score"},{"Services_Satisfaction","services_satisfaction_score"},{"Campus_Belonging","belonging_score_numeric"},{"Positive_Feedback","Improved Experience"},{"Improvement_Feedback","Suggested Improvement"}}),
    #"Validated Scores" = Table.TransformColumns(#"Renamed Columns",{{"academic_satisfaction_score",each if List.Contains({1,2,3,4},_) then _ else null,Int64.Type},{"services_satisfaction_score",each if List.Contains({1,2,3,4},_) then _ else null,Int64.Type},{"belonging_score_numeric",each if List.Contains({1,2,3,4,5},_) then _ else null,Int64.Type}}),
    #"Added Term" = Table.AddColumn(#"Validated Scores","Term",each Lookup(TermMap,[Term_Code]),type text),
    #"Added Program" = Table.AddColumn(#"Added Term","Program/Major",each Lookup(ProgramMap,[Program_Code]),type text),
    #"Added Academic Satisfaction" = Table.AddColumn(#"Added Program","Academic Satisfaction",each Lookup(SatisfactionMap,[academic_satisfaction_score]),type text),
    #"Added Services Satisfaction" = Table.AddColumn(#"Added Academic Satisfaction","Services Satisfaction",each Lookup(SatisfactionMap,[services_satisfaction_score]),type text),
    #"Added Belonging Score" = Table.AddColumn(#"Added Services Satisfaction","Belonging Score",each if [Survey_Version]="Legacy" then Lookup(SatisfactionMap,[belonging_score_numeric]) else Lookup(BelongingMap,[belonging_score_numeric]),type text),
    #"Added Outlier Flag" = Table.AddColumn(#"Added Belonging Score","events_outlier_flag",each if [Events Attended]=null then null else if [Events Attended]>=10 then "Outlier" else "Normal",type text),
    #"Added Email Placeholder" = Table.AddColumn(#"Added Outlier Flag","Email",each null,type text),
    #"Added Student ID Placeholder" = Table.AddColumn(#"Added Email Placeholder","Student ID",each null,Int64.Type)
in
    #"Added Student ID Placeholder"
