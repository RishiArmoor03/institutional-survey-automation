let
    Source = GoogleSheets.Contents("PASTE_PRIVATE_GOOGLE_SHEETS_URL_HERE"),
    Clean_Responses_Table = Source{[name="Clean_Responses",ItemKind="Table"]}[Data],
    #"Promoted Headers" = Table.PromoteHeaders(Clean_Responses_Table, [PromoteAllScalars=true]),
    #"Changed Type" = Table.TransformColumnTypes(#"Promoted Headers",{{"ResponseId", type text}, {"RecordedDate", type datetime}, {"Term_Code", Int64.Type}, {"Program_Code", Int64.Type}, {"Other_Program", type text}, {"Events_Attended", Int64.Type}, {"Academic_Satisfaction", Int64.Type}, {"Services_Used", type text}, {"Services_Satisfaction", Int64.Type}, {"Campus_Belonging", Int64.Type}, {"Positive_Feedback", type text}, {"Improvement_Feedback", type text}, {"Survey_Version", type text}, {"Data_Quality_Status", type text}})
in
    #"Changed Type"
