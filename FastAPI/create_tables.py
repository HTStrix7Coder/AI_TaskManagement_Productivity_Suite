from database import engine
import models

models.Base.metadata.drop_all(bind=engine)   # Drops all tables
models.Base.metadata.create_all(bind=engine) # Creates all tables fresh
